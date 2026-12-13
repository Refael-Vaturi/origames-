DROP POLICY "Profiles viewable by authenticated" ON public.profiles;
DROP POLICY "Admins can view all profiles" ON public.profiles;
CREATE POLICY "Owners and admins can read profiles" ON public.profiles FOR SELECT TO authenticated
USING (user_id = (select auth.uid()) OR (select public.is_admin()));

-- Deliberately expose only the established public identity fields, never email or economy.
CREATE OR REPLACE VIEW public.profiles_public WITH (security_invoker = false, security_barrier = true) AS
SELECT user_id, display_name, username, avatar_url, level, country, id, last_seen
FROM public.profiles;
GRANT SELECT ON public.profiles_public TO anon, authenticated;

DROP POLICY "public read site_settings" ON public.site_settings;
DROP POLICY "admin write site_settings" ON public.site_settings;
CREATE POLICY "Admins read site settings" ON public.site_settings FOR SELECT TO authenticated USING ((select public.is_admin()));
CREATE POLICY "Admins insert site settings" ON public.site_settings FOR INSERT TO authenticated WITH CHECK ((select public.is_admin()));
CREATE POLICY "Admins update site settings" ON public.site_settings FOR UPDATE TO authenticated USING ((select public.is_admin())) WITH CHECK ((select public.is_admin()));
CREATE POLICY "Admins delete site settings" ON public.site_settings FOR DELETE TO authenticated USING ((select public.is_admin()));

DROP POLICY "Announcements images are public readable" ON storage.objects;
CREATE POLICY "Owners and admins read announcement images" ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'announcements' AND (owner_id = (select auth.uid()::text) OR (select public.is_admin())));

-- Exercise real SELECT policies under a non-admin role; fail and roll back on leaks.
DO $tests$
DECLARE public_count bigint; visible_count bigint;
BEGIN
  SELECT count(*) INTO public_count FROM public.profiles;
  PERFORM set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-000000000001","role":"authenticated","email":"security-regression@example.invalid"}', true);
  PERFORM set_config('role', 'authenticated', true);
  SELECT count(*) INTO visible_count FROM public.profiles WHERE user_id <> '00000000-0000-4000-8000-000000000001'::uuid;
  IF visible_count <> 0 THEN RAISE EXCEPTION 'Profile privacy regression'; END IF;
  SELECT count(*) INTO visible_count FROM public.site_settings;
  IF visible_count <> 0 THEN RAISE EXCEPTION 'Settings privacy regression'; END IF;
  SELECT count(*) INTO visible_count FROM storage.objects WHERE bucket_id = 'announcements' AND owner_id IS DISTINCT FROM '00000000-0000-4000-8000-000000000001';
  IF visible_count <> 0 THEN RAISE EXCEPTION 'Announcement storage privacy regression'; END IF;
  SELECT count(*) INTO visible_count FROM public.profiles_public;
  IF visible_count <> public_count THEN RAISE EXCEPTION 'Public player discovery regression'; END IF;
  PERFORM set_config('role', 'none', true);
  PERFORM set_config('request.jwt.claims', '{}', true);
END;
$tests$;