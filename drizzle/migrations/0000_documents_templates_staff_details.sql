-- Staff details ---------------------------------------------------------
ALTER TABLE public.staff_invitations
  ADD COLUMN full_name text,
  ADD COLUMN designation text,
  ADD COLUMN signature text;
ALTER TABLE public.staff_invitations DROP CONSTRAINT staff_invitations_role_check;
ALTER TABLE public.staff_invitations ADD CONSTRAINT staff_invitations_detail_lengths CHECK (
  char_length(coalesce(full_name, '')) <= 120
  AND char_length(coalesce(designation, '')) <= 120
  AND char_length(coalesce(signature, '')) <= 300000
);

CREATE FUNCTION public.add_staff(p_email text, p_full_name text, p_designation text, p_role public.app_role, p_signature text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
DECLARE
  normalized_email text := lower(btrim(coalesce(p_email, '')));
  v_name text := btrim(coalesce(p_full_name, ''));
  v_designation text := nullif(btrim(coalesce(p_designation, '')), '');
  v_signature text := nullif(p_signature, '');
  target_user uuid;
BEGIN
  IF auth.uid() IS NULL
     OR NOT public.has_role(auth.uid(), 'admin'::public.app_role)
     OR NOT public.has_mfa_admin_access() THEN
    RAISE EXCEPTION 'MFA-protected administrator access required';
  END IF;
  IF p_role IS NULL THEN
    RAISE EXCEPTION 'Choose a role';
  END IF;
  IF length(normalized_email) > 254
     OR normalized_email !~ '^[A-Za-z0-9.!#$%&''*+/=?^_`{|}~-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+$' THEN
    RAISE EXCEPTION 'Enter a valid staff email address';
  END IF;
  IF char_length(v_name) NOT BETWEEN 1 AND 120 THEN
    RAISE EXCEPTION 'Enter the staff member''s name (up to 120 characters)';
  END IF;
  IF char_length(coalesce(v_designation, '')) > 120 THEN
    RAISE EXCEPTION 'Designation is too long';
  END IF;
  IF v_signature IS NOT NULL AND (char_length(v_signature) > 300000
     OR v_signature !~ '^data:image/(png|jpeg);base64,[A-Za-z0-9+/=]+$') THEN
    RAISE EXCEPTION 'The signature must be a PNG or JPEG image under 200 KB';
  END IF;

  INSERT INTO public.staff_invitations (email, role, created_by, full_name, designation, signature)
    VALUES (normalized_email, p_role, auth.uid(), v_name, v_designation, v_signature)
    ON CONFLICT (email) DO UPDATE SET
      role = EXCLUDED.role,
      created_by = EXCLUDED.created_by,
      full_name = EXCLUDED.full_name,
      designation = EXCLUDED.designation,
      signature = coalesce(EXCLUDED.signature, public.staff_invitations.signature);

  SELECT u.id INTO target_user FROM auth.users u WHERE lower(u.email) = normalized_email LIMIT 1;
  IF target_user IS NULL THEN
    RETURN false;
  END IF;

  -- An administrator never changes their own role here.
  IF target_user <> auth.uid() THEN
    INSERT INTO public.user_roles (user_id, role) VALUES (target_user, p_role)
      ON CONFLICT (user_id) DO UPDATE SET role = EXCLUDED.role;
  END IF;

  UPDATE public.staff_invitations
    SET accepted_user_id = target_user, accepted_at = coalesce(accepted_at, now())
    WHERE email = normalized_email;
  RETURN true;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.add_staff(text, text, text, public.app_role, text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.add_staff(text, text, text, public.app_role, text) TO authenticated;

CREATE FUNCTION public.list_signatories()
RETURNS TABLE (full_name text, designation text, signature text)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT i.full_name, i.designation, i.signature
  FROM public.staff_invitations i
  WHERE i.full_name IS NOT NULL
    AND public.has_staff_access(auth.uid())
    AND public.has_mfa_admin_access()
  ORDER BY i.full_name
$$;
REVOKE EXECUTE ON FUNCTION public.list_signatories() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.list_signatories() TO authenticated;

GRANT EXECUTE ON FUNCTION public.has_staff_access(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.has_mfa_admin_access() TO authenticated, service_role;

-- Templates ------------------------------------------------------------
CREATE TYPE public.document_type AS ENUM ('offer_letter', 'completion_certificate', 'letter_of_recommendation');
CREATE TYPE public.document_status AS ENUM ('draft', 'issued', 'revoked', 'archived');

CREATE FUNCTION public.touch_updated_at()
RETURNS trigger LANGUAGE plpgsql SET search_path = public, pg_temp AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

CREATE TABLE public.document_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(btrim(name)) BETWEEN 1 AND 120),
  doc_type public.document_type NOT NULL,
  html text NOT NULL CHECK (char_length(html) BETWEEN 1 AND 200000),
  placeholder_schema jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_by uuid NOT NULL DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX document_templates_type_idx ON public.document_templates (doc_type, name);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.document_templates TO authenticated;
GRANT ALL ON public.document_templates TO service_role;
ALTER TABLE public.document_templates ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Verified staff read templates" ON public.document_templates FOR SELECT TO authenticated
  USING ((SELECT public.has_staff_access((SELECT auth.uid()))) AND (SELECT public.has_mfa_admin_access()));
CREATE POLICY "Verified admins add templates" ON public.document_templates FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)) AND (SELECT public.has_mfa_admin_access()));
CREATE POLICY "Verified admins change templates" ON public.document_templates FOR UPDATE TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)) AND (SELECT public.has_mfa_admin_access()))
  WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)) AND (SELECT public.has_mfa_admin_access()));
CREATE POLICY "Verified admins delete templates" ON public.document_templates FOR DELETE TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)) AND (SELECT public.has_mfa_admin_access()));
CREATE TRIGGER document_templates_touch BEFORE UPDATE ON public.document_templates
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- Documents ------------------------------------------------------------
CREATE TABLE public.internship_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  doc_type public.document_type NOT NULL,
  template_id uuid REFERENCES public.document_templates(id) ON DELETE SET NULL,
  reference_no text NOT NULL DEFAULT '' UNIQUE,
  verification_code text UNIQUE,
  qr_enabled boolean NOT NULL DEFAULT true,
  recipient_name text NOT NULL CHECK (char_length(btrim(recipient_name)) BETWEEN 1 AND 160),
  form_data jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (pg_column_size(form_data) < 600000),
  status public.document_status NOT NULL DEFAULT 'draft',
  consent_confirmed boolean NOT NULL CHECK (consent_confirmed),
  pdf_path text,
  issued_at timestamptz,
  created_by uuid NOT NULL DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT recommendation_letters_have_no_qr CHECK (
    doc_type <> 'letter_of_recommendation' OR (qr_enabled = false AND verification_code IS NULL)
  ),
  CONSTRAINT certificates_have_a_code CHECK (
    doc_type <> 'completion_certificate' OR verification_code IS NOT NULL
  )
);
CREATE INDEX internship_documents_type_created_idx ON public.internship_documents (doc_type, created_at DESC, id);
CREATE INDEX internship_documents_created_idx ON public.internship_documents (created_at DESC, id);
CREATE INDEX internship_documents_template_idx ON public.internship_documents (template_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.internship_documents TO authenticated;
GRANT ALL ON public.internship_documents TO service_role;
ALTER TABLE public.internship_documents ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Verified staff read documents" ON public.internship_documents FOR SELECT TO authenticated
  USING ((SELECT public.has_staff_access((SELECT auth.uid()))) AND (SELECT public.has_mfa_admin_access()));
CREATE POLICY "Verified staff create documents" ON public.internship_documents FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.has_staff_access((SELECT auth.uid()))) AND (SELECT public.has_mfa_admin_access()));
CREATE POLICY "Verified staff update documents" ON public.internship_documents FOR UPDATE TO authenticated
  USING ((SELECT public.has_staff_access((SELECT auth.uid()))) AND (SELECT public.has_mfa_admin_access()))
  WITH CHECK ((SELECT public.has_staff_access((SELECT auth.uid()))) AND (SELECT public.has_mfa_admin_access()));
CREATE POLICY "Verified admins delete documents" ON public.internship_documents FOR DELETE TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)) AND (SELECT public.has_mfa_admin_access()));

CREATE FUNCTION public.prepare_internship_document()
RETURNS trigger LANGUAGE plpgsql SET search_path = public, pg_temp AS $$
DECLARE
  hex_a text := replace(gen_random_uuid()::text, '-', '');
  hex_b text := replace(gen_random_uuid()::text, '-', '');
BEGIN
  IF TG_OP = 'INSERT' THEN
    NEW.created_by := coalesce(auth.uid(), NEW.created_by);
    NEW.reference_no := 'BK-' || CASE NEW.doc_type
        WHEN 'offer_letter' THEN 'OL'
        WHEN 'completion_certificate' THEN 'IC'
        ELSE 'LR' END
      || '-' || to_char(now(), 'YYYY') || '-' || upper(substr(hex_a, 1, 8));
    IF NEW.doc_type = 'completion_certificate' THEN
      NEW.verification_code := upper(substr(hex_a, 21, 12) || substr(hex_b, 21, 12));
      NEW.qr_enabled := true;
    ELSE
      NEW.verification_code := NULL;
      IF NEW.doc_type = 'letter_of_recommendation' THEN
        NEW.qr_enabled := false;
      END IF;
    END IF;
    IF NEW.status = 'issued' THEN
      NEW.issued_at := now();
    END IF;
  ELSE
    NEW.doc_type := OLD.doc_type;
    NEW.reference_no := OLD.reference_no;
    NEW.verification_code := OLD.verification_code;
    NEW.created_by := OLD.created_by;
    NEW.created_at := OLD.created_at;
    NEW.issued_at := OLD.issued_at;
    IF OLD.doc_type = 'letter_of_recommendation' THEN
      NEW.qr_enabled := false;
    ELSIF OLD.doc_type = 'completion_certificate' THEN
      NEW.qr_enabled := true;
    END IF;
    IF NEW.status = 'issued' AND OLD.issued_at IS NULL THEN
      NEW.issued_at := now();
    END IF;
    NEW.updated_at := now();
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER internship_documents_prepare BEFORE INSERT OR UPDATE ON public.internship_documents
  FOR EACH ROW EXECUTE FUNCTION public.prepare_internship_document();

-- Dashboard counts: runs with the caller's own access.
CREATE FUNCTION public.document_stats()
RETURNS TABLE (doc_type text, status text, total bigint)
LANGUAGE sql STABLE SET search_path = public, pg_temp AS $$
  SELECT d.doc_type::text, d.status::text, count(*)
  FROM public.internship_documents d
  GROUP BY 1, 2
$$;
REVOKE EXECUTE ON FUNCTION public.document_stats() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.document_stats() TO authenticated;

-- Public certificate check: returns only what an employer needs to confirm.
CREATE FUNCTION public.verify_certificate(p_code text)
RETURNS TABLE (recipient_name text, reference_no text, internship_field text, tenure text, status text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
  SELECT d.recipient_name, d.reference_no, d.form_data ->> 'internship_field', d.form_data ->> 'tenure', d.status::text
  FROM public.internship_documents d
  WHERE d.doc_type = 'completion_certificate'
    AND char_length(coalesce(p_code, '')) BETWEEN 16 AND 40
    AND d.verification_code = upper(btrim(p_code))
    AND d.status IN ('issued', 'revoked')
$$;
GRANT EXECUTE ON FUNCTION public.verify_certificate(text) TO anon, authenticated;

-- Stored PDFs ----------------------------------------------------------
CREATE POLICY "Verified staff read document files" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'documents' AND (SELECT public.has_staff_access((SELECT auth.uid()))) AND (SELECT public.has_mfa_admin_access()));
CREATE POLICY "Verified staff add document files" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'documents' AND (SELECT public.has_staff_access((SELECT auth.uid()))) AND (SELECT public.has_mfa_admin_access()));
CREATE POLICY "Verified staff replace document files" ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'documents' AND (SELECT public.has_staff_access((SELECT auth.uid()))) AND (SELECT public.has_mfa_admin_access()))
  WITH CHECK (bucket_id = 'documents' AND (SELECT public.has_staff_access((SELECT auth.uid()))) AND (SELECT public.has_mfa_admin_access()));
CREATE POLICY "Verified admins delete document files" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'documents' AND (SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)) AND (SELECT public.has_mfa_admin_access()));