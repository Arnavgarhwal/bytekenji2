DO $$ BEGIN
  CREATE TYPE public.app_role AS ENUM ('admin', 'staff');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE public.user_roles (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can read their own role" ON public.user_roles
  FOR SELECT TO authenticated USING (user_id = (select auth.uid()));

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

CREATE TABLE public.staff_invitations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  role public.app_role NOT NULL DEFAULT 'staff' CHECK (role = 'staff'),
  created_by uuid NOT NULL,
  accepted_user_id uuid,
  accepted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (email)
);
CREATE INDEX staff_invitations_created_by_idx ON public.staff_invitations (created_by);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.staff_invitations TO authenticated;
GRANT ALL ON public.staff_invitations TO service_role;
ALTER TABLE public.staff_invitations ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.mfa_recovery_codes (
  user_id uuid NOT NULL,
  code_hash text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, code_hash)
);
CREATE INDEX mfa_recovery_codes_user_idx ON public.mfa_recovery_codes (user_id);
GRANT ALL ON public.mfa_recovery_codes TO service_role;
ALTER TABLE public.mfa_recovery_codes ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.mfa_recovery_grants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX mfa_recovery_grants_user_expiry_idx ON public.mfa_recovery_grants (user_id, expires_at DESC);
GRANT ALL ON public.mfa_recovery_grants TO service_role;
ALTER TABLE public.mfa_recovery_grants ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_mfa_admin_access()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
  SELECT coalesce((auth.jwt() ->> 'aal') = 'aal2', false)
    OR EXISTS (
      SELECT 1 FROM public.mfa_recovery_grants
      WHERE user_id = (select auth.uid()) AND expires_at > now()
    )
$$;
REVOKE EXECUTE ON FUNCTION public.has_mfa_admin_access() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_mfa_admin_access() TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.has_staff_access(_user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role IN ('admin'::public.app_role, 'staff'::public.app_role)
  )
$$;
REVOKE EXECUTE ON FUNCTION public.has_staff_access(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_staff_access(uuid) TO authenticated, service_role;

CREATE POLICY "MFA admins manage staff invitations" ON public.staff_invitations
  FOR ALL TO authenticated
  USING (public.has_role((select auth.uid()), 'admin'::public.app_role) AND public.has_mfa_admin_access())
  WITH CHECK (public.has_role((select auth.uid()), 'admin'::public.app_role) AND public.has_mfa_admin_access());

CREATE OR REPLACE FUNCTION public.bootstrap_initial_admin()
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, auth, pg_temp AS $$
DECLARE
  current_email text;
  is_confirmed boolean;
BEGIN
  IF auth.uid() IS NULL THEN RETURN false; END IF;
  SELECT lower(email), email_confirmed_at IS NOT NULL
    INTO current_email, is_confirmed FROM auth.users WHERE id = auth.uid();
  IF current_email <> 'arnavgarhwal@gmail.com' OR NOT coalesce(is_confirmed, false) THEN
    RETURN false;
  END IF;
  INSERT INTO public.user_roles (user_id, role)
    VALUES (auth.uid(), 'admin')
    ON CONFLICT (user_id) DO NOTHING;
  RETURN public.has_role(auth.uid(), 'admin'::public.app_role);
END;
$$;
REVOKE EXECUTE ON FUNCTION public.bootstrap_initial_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.bootstrap_initial_admin() TO authenticated;

CREATE OR REPLACE FUNCTION public.assign_invited_staff_role()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, auth, pg_temp AS $$
DECLARE
  normalized_email text;
BEGIN
  normalized_email := lower(trim(coalesce(NEW.email, '')));
  IF normalized_email = '' THEN RETURN NEW; END IF;

  IF normalized_email = 'arnavgarhwal@gmail.com' AND NEW.email_confirmed_at IS NOT NULL THEN
    INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'admin')
      ON CONFLICT (user_id) DO NOTHING;
  ELSIF EXISTS (
    SELECT 1 FROM public.staff_invitations WHERE email = normalized_email AND accepted_user_id IS NULL
  ) THEN
    INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'staff')
      ON CONFLICT (user_id) DO NOTHING;
    UPDATE public.staff_invitations
      SET accepted_user_id = NEW.id, accepted_at = now()
      WHERE email = normalized_email AND accepted_user_id IS NULL;
  END IF;
  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.assign_invited_staff_role() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS assign_invited_staff_role_on_auth_user ON auth.users;
CREATE TRIGGER assign_invited_staff_role_on_auth_user
  AFTER INSERT OR UPDATE OF email, email_confirmed_at ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.assign_invited_staff_role();

CREATE OR REPLACE FUNCTION public.has_my_mfa_recovery_codes()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
  SELECT EXISTS (SELECT 1 FROM public.mfa_recovery_codes WHERE user_id = (select auth.uid()))
$$;
REVOKE EXECUTE ON FUNCTION public.has_my_mfa_recovery_codes() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_my_mfa_recovery_codes() TO authenticated;

CREATE OR REPLACE FUNCTION public.replace_my_mfa_recovery_codes(p_code_hashes text[])
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE current_user_id uuid := auth.uid();
BEGIN
  IF current_user_id IS NULL OR NOT public.has_staff_access(current_user_id) OR NOT public.has_mfa_admin_access() THEN
    RAISE EXCEPTION 'MFA-protected staff session required';
  END IF;
  IF coalesce(array_length(p_code_hashes, 1), 0) <> 10
     OR EXISTS (SELECT 1 FROM unnest(p_code_hashes) AS value WHERE value !~ '^[0-9a-f]{64}$')
     OR (SELECT count(DISTINCT value) FROM unnest(p_code_hashes) AS value) <> 10 THEN
    RAISE EXCEPTION 'Exactly ten unique SHA-256 recovery-code hashes are required';
  END IF;
  DELETE FROM public.mfa_recovery_codes WHERE user_id = current_user_id;
  INSERT INTO public.mfa_recovery_codes (user_id, code_hash)
    SELECT current_user_id, value FROM unnest(p_code_hashes) AS value;
  RETURN 10;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.replace_my_mfa_recovery_codes(text[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.replace_my_mfa_recovery_codes(text[]) TO authenticated;

CREATE OR REPLACE FUNCTION public.redeem_my_mfa_recovery_code(p_code_hash text)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE current_user_id uuid := auth.uid();
DECLARE removed_hash text;
BEGIN
  IF current_user_id IS NULL OR p_code_hash !~ '^[0-9a-f]{64}$' OR NOT public.has_staff_access(current_user_id) THEN
    RETURN false;
  END IF;
  DELETE FROM public.mfa_recovery_codes
    WHERE user_id = current_user_id AND code_hash = p_code_hash
    RETURNING code_hash INTO removed_hash;
  IF removed_hash IS NULL THEN RETURN false; END IF;
  INSERT INTO public.mfa_recovery_grants (user_id, expires_at)
    VALUES (current_user_id, now() + interval '10 minutes');
  RETURN true;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.redeem_my_mfa_recovery_code(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.redeem_my_mfa_recovery_code(text) TO authenticated;

INSERT INTO public.user_roles (user_id, role)
  SELECT id, 'admin'::public.app_role FROM auth.users
  WHERE lower(email) = 'arnavgarhwal@gmail.com' AND email_confirmed_at IS NOT NULL
  ON CONFLICT (user_id) DO NOTHING;