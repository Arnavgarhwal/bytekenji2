CREATE OR REPLACE FUNCTION public.invite_staff(p_email text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
DECLARE
  normalized_email text := lower(trim(coalesce(p_email, '')));
  invited_user_id uuid;
BEGIN
  IF auth.uid() IS NULL
     OR NOT public.has_role(auth.uid(), 'admin'::public.app_role)
     OR NOT public.has_mfa_admin_access() THEN
    RAISE EXCEPTION 'MFA-protected administrator access required';
  END IF;

  IF length(normalized_email) > 254
     OR normalized_email !~ '^[A-Za-z0-9.!#$%&''*+/=?^_`{|}~-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+$' THEN
    RAISE EXCEPTION 'Enter a valid staff email address';
  END IF;

  INSERT INTO public.staff_invitations (email, role, created_by)
    VALUES (normalized_email, 'staff'::public.app_role, auth.uid())
    ON CONFLICT (email) DO UPDATE SET created_by = EXCLUDED.created_by;

  SELECT id INTO invited_user_id FROM auth.users WHERE lower(email) = normalized_email LIMIT 1;
  IF invited_user_id IS NULL THEN
    RETURN false;
  END IF;

  INSERT INTO public.user_roles (user_id, role)
    VALUES (invited_user_id, 'staff'::public.app_role)
    ON CONFLICT (user_id) DO NOTHING;

  UPDATE public.staff_invitations
    SET accepted_user_id = invited_user_id, accepted_at = coalesce(accepted_at, now())
    WHERE email = normalized_email;

  RETURN true;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.invite_staff(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.invite_staff(text) TO authenticated;

CREATE OR REPLACE FUNCTION public.assign_invited_staff_role()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
DECLARE
  normalized_email text;
BEGIN
  normalized_email := lower(trim(coalesce(NEW.email, '')));
  IF normalized_email = '' THEN RETURN NEW; END IF;

  IF normalized_email = 'arnavgarhwal@gmail.com' AND NEW.email_confirmed_at IS NOT NULL THEN
    INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'admin'::public.app_role)
      ON CONFLICT (user_id) DO NOTHING;
  ELSIF EXISTS (
    SELECT 1 FROM public.staff_invitations WHERE email = normalized_email
  ) THEN
    INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'staff'::public.app_role)
      ON CONFLICT (user_id) DO NOTHING;
    UPDATE public.staff_invitations
      SET accepted_user_id = NEW.id, accepted_at = coalesce(accepted_at, now())
      WHERE email = normalized_email;
  END IF;
  RETURN NEW;
END;
$$;