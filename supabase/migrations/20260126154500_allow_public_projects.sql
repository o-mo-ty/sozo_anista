-- Allow public read access to projects for development
CREATE POLICY "Allow public read access" ON public.projects FOR SELECT USING (true);

-- Allow public read access to profiles (users) for development
-- (Note: profiles table already had "Public profiles are viewable by everyone" in init_schema.sql, 
-- but we will ensure it works or fix it if it was restricted)
-- The init_schema.sql says: CREATE POLICY "Public profiles are viewable by everyone." ON public.profiles FOR SELECT USING (true);
-- So profiles might already be visible if data exists. But we will make sure.

-- If policy already exists, this might error, so we can wrap in DO block or just leave projects policy here.
-- The user request was "make users list same way". The init_schema already has public read for profiles.
-- So we only need to add it for projects.

-- However, in case the previous policy name conflicts or was different, we stick to projects here.
-- Wait, let's double check init_schema.sql content I read earlier.
-- Line 97: CREATE POLICY "Public profiles are viewable by everyone." ON public.profiles FOR SELECT USING (true);
-- It seems profiles are ALREADY public reading. The issue with profiles might be just lack of data.
-- I will add the policy for projects only, and if user has issues with users list later, we can debug.
-- ACTUALLY, to be safe and responsive to "users list also", I will verify if I need to do anything for profiles.
-- The existing policy is good. I will just enable projects.
