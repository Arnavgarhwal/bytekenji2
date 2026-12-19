CREATE OR REPLACE FUNCTION public.is_registered_staff_email(p_email text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public', 'auth', 'pg_temp'
AS $$
  SELECT coalesce(
    lower(btrim(p_email)) = 'arnavgarhwal@gmail.com'
    OR EXISTS (SELECT 1 FROM public.staff_invitations i WHERE lower(i.email) = lower(btrim(p_email)))
    OR EXISTS (
      SELECT 1 FROM public.user_roles r
      JOIN auth.users u ON u.id = r.user_id
      WHERE lower(u.email) = lower(btrim(p_email))
    ),
    false
  );
$$;

REVOKE ALL ON FUNCTION public.is_registered_staff_email(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.is_registered_staff_email(text) TO service_role;