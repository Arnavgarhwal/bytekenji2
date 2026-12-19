CREATE FUNCTION public.bind_invited_account(p_user_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
DECLARE
  account_email text;
  invited_role public.app_role;
BEGIN
  SELECT lower(u.email) INTO account_email FROM auth.users u WHERE u.id = p_user_id;
  IF account_email IS NULL THEN
    RETURN false;
  END IF;
  SELECT i.role INTO invited_role FROM public.staff_invitations i WHERE i.email = account_email;
  IF invited_role IS NULL THEN
    RETURN false;
  END IF;
  INSERT INTO public.user_roles (user_id, role) VALUES (p_user_id, invited_role)
    ON CONFLICT (user_id) DO NOTHING;
  UPDATE public.staff_invitations
    SET accepted_user_id = p_user_id, accepted_at = coalesce(accepted_at, now())
    WHERE email = account_email;
  RETURN true;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.bind_invited_account(uuid) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.bind_invited_account(uuid) TO service_role;