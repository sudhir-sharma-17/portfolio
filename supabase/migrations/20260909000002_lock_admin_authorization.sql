-- ==============================================================================
-- SUDHIR SHARMA PORTFOLIO - SUPABASE DATABASE MIGRATION
-- Phase 5.3: Strict Admin Authorization via Database RLS
-- ==============================================================================

-- 1. Create dedicated admin_users registry table
CREATE TABLE IF NOT EXISTS public.admin_users (
    user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Enable RLS on admin_users table (prevents public inspection)
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can view admin_users" ON public.admin_users;
CREATE POLICY "Admins can view admin_users"
    ON public.admin_users FOR SELECT
    TO authenticated
    USING (user_id = auth.uid());

-- 3. Create secure is_admin() verification function
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.admin_users WHERE user_id = auth.uid()
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- ==============================================================================
-- 4. UPDATE RLS POLICIES FOR ALL 8 PORTFOLIO TABLES
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. Profiles Policies
-- ------------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON public.profiles;
CREATE POLICY "Public profiles are viewable by everyone" 
    ON public.profiles FOR SELECT 
    USING (true);

DROP POLICY IF EXISTS "Admins can insert profile" ON public.profiles;
DROP POLICY IF EXISTS "Only authorized admin can insert profile" ON public.profiles;
CREATE POLICY "Only authorized admin can insert profile" 
    ON public.profiles FOR INSERT 
    TO authenticated 
    WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can update profile" ON public.profiles;
DROP POLICY IF EXISTS "Only authorized admin can update profile" ON public.profiles;
CREATE POLICY "Only authorized admin can update profile" 
    ON public.profiles FOR UPDATE 
    TO authenticated 
    USING (public.is_admin()) 
    WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete profile" ON public.profiles;
DROP POLICY IF EXISTS "Only authorized admin can delete profile" ON public.profiles;
CREATE POLICY "Only authorized admin can delete profile" 
    ON public.profiles FOR DELETE 
    TO authenticated 
    USING (public.is_admin());

-- ------------------------------------------------------------------------------
-- 2. Projects Policies
-- ------------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public projects are viewable by everyone" ON public.projects;
CREATE POLICY "Public projects are viewable by everyone" 
    ON public.projects FOR SELECT 
    USING (status = 'published' OR published = true OR public.is_admin());

DROP POLICY IF EXISTS "Admins can insert projects" ON public.projects;
DROP POLICY IF EXISTS "Only authorized admin can insert projects" ON public.projects;
CREATE POLICY "Only authorized admin can insert projects" 
    ON public.projects FOR INSERT 
    TO authenticated 
    WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can update projects" ON public.projects;
DROP POLICY IF EXISTS "Only authorized admin can update projects" ON public.projects;
CREATE POLICY "Only authorized admin can update projects" 
    ON public.projects FOR UPDATE 
    TO authenticated 
    USING (public.is_admin()) 
    WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete projects" ON public.projects;
DROP POLICY IF EXISTS "Only authorized admin can delete projects" ON public.projects;
CREATE POLICY "Only authorized admin can delete projects" 
    ON public.projects FOR DELETE 
    TO authenticated 
    USING (public.is_admin());

-- ------------------------------------------------------------------------------
-- 3. Project Sections Policies
-- ------------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public project sections are viewable by everyone" ON public.project_sections;
CREATE POLICY "Public project sections are viewable by everyone" 
    ON public.project_sections FOR SELECT 
    USING (true);

DROP POLICY IF EXISTS "Admins can insert project sections" ON public.project_sections;
DROP POLICY IF EXISTS "Only authorized admin can insert project sections" ON public.project_sections;
CREATE POLICY "Only authorized admin can insert project sections" 
    ON public.project_sections FOR INSERT 
    TO authenticated 
    WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can update project sections" ON public.project_sections;
DROP POLICY IF EXISTS "Only authorized admin can update project sections" ON public.project_sections;
CREATE POLICY "Only authorized admin can update project sections" 
    ON public.project_sections FOR UPDATE 
    TO authenticated 
    USING (public.is_admin()) 
    WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete project sections" ON public.project_sections;
DROP POLICY IF EXISTS "Only authorized admin can delete project sections" ON public.project_sections;
CREATE POLICY "Only authorized admin can delete project sections" 
    ON public.project_sections FOR DELETE 
    TO authenticated 
    USING (public.is_admin());

-- ------------------------------------------------------------------------------
-- 4. Skills Policies
-- ------------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public skills are viewable by everyone" ON public.skills;
CREATE POLICY "Public skills are viewable by everyone" 
    ON public.skills FOR SELECT 
    USING (true);

DROP POLICY IF EXISTS "Admins can insert skills" ON public.skills;
DROP POLICY IF EXISTS "Only authorized admin can insert skills" ON public.skills;
CREATE POLICY "Only authorized admin can insert skills" 
    ON public.skills FOR INSERT 
    TO authenticated 
    WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can update skills" ON public.skills;
DROP POLICY IF EXISTS "Only authorized admin can update skills" ON public.skills;
CREATE POLICY "Only authorized admin can update skills" 
    ON public.skills FOR UPDATE 
    TO authenticated 
    USING (public.is_admin()) 
    WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete skills" ON public.skills;
DROP POLICY IF EXISTS "Only authorized admin can delete skills" ON public.skills;
CREATE POLICY "Only authorized admin can delete skills" 
    ON public.skills FOR DELETE 
    TO authenticated 
    USING (public.is_admin());

-- ------------------------------------------------------------------------------
-- 5. Certifications Policies
-- ------------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public certifications are viewable by everyone" ON public.certifications;
CREATE POLICY "Public certifications are viewable by everyone" 
    ON public.certifications FOR SELECT 
    USING (true);

DROP POLICY IF EXISTS "Admins can insert certifications" ON public.certifications;
DROP POLICY IF EXISTS "Only authorized admin can insert certifications" ON public.certifications;
CREATE POLICY "Only authorized admin can insert certifications" 
    ON public.certifications FOR INSERT 
    TO authenticated 
    WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can update certifications" ON public.certifications;
DROP POLICY IF EXISTS "Only authorized admin can update certifications" ON public.certifications;
CREATE POLICY "Only authorized admin can update certifications" 
    ON public.certifications FOR UPDATE 
    TO authenticated 
    USING (public.is_admin()) 
    WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete certifications" ON public.certifications;
DROP POLICY IF EXISTS "Only authorized admin can delete certifications" ON public.certifications;
CREATE POLICY "Only authorized admin can delete certifications" 
    ON public.certifications FOR DELETE 
    TO authenticated 
    USING (public.is_admin());

-- ------------------------------------------------------------------------------
-- 6. Experiences Policies
-- ------------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public experiences are viewable by everyone" ON public.experiences;
CREATE POLICY "Public experiences are viewable by everyone" 
    ON public.experiences FOR SELECT 
    USING (true);

DROP POLICY IF EXISTS "Admins can insert experiences" ON public.experiences;
DROP POLICY IF EXISTS "Only authorized admin can insert experiences" ON public.experiences;
CREATE POLICY "Only authorized admin can insert experiences" 
    ON public.experiences FOR INSERT 
    TO authenticated 
    WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can update experiences" ON public.experiences;
DROP POLICY IF EXISTS "Only authorized admin can update experiences" ON public.experiences;
CREATE POLICY "Only authorized admin can update experiences" 
    ON public.experiences FOR UPDATE 
    TO authenticated 
    USING (public.is_admin()) 
    WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete experiences" ON public.experiences;
DROP POLICY IF EXISTS "Only authorized admin can delete experiences" ON public.experiences;
CREATE POLICY "Only authorized admin can delete experiences" 
    ON public.experiences FOR DELETE 
    TO authenticated 
    USING (public.is_admin());

-- ------------------------------------------------------------------------------
-- 7. Education Policies
-- ------------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public education records are viewable by everyone" ON public.education;
CREATE POLICY "Public education records are viewable by everyone" 
    ON public.education FOR SELECT 
    USING (true);

DROP POLICY IF EXISTS "Admins can insert education" ON public.education;
DROP POLICY IF EXISTS "Only authorized admin can insert education" ON public.education;
CREATE POLICY "Only authorized admin can insert education" 
    ON public.education FOR INSERT 
    TO authenticated 
    WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can update education" ON public.education;
DROP POLICY IF EXISTS "Only authorized admin can update education" ON public.education;
CREATE POLICY "Only authorized admin can update education" 
    ON public.education FOR UPDATE 
    TO authenticated 
    USING (public.is_admin()) 
    WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete education" ON public.education;
DROP POLICY IF EXISTS "Only authorized admin can delete education" ON public.education;
CREATE POLICY "Only authorized admin can delete education" 
    ON public.education FOR DELETE 
    TO authenticated 
    USING (public.is_admin());

-- ------------------------------------------------------------------------------
-- 8. Social Links Policies
-- ------------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public social links are viewable by everyone" ON public.social_links;
CREATE POLICY "Public social links are viewable by everyone" 
    ON public.social_links FOR SELECT 
    USING (true);

DROP POLICY IF EXISTS "Admins can insert social links" ON public.social_links;
DROP POLICY IF EXISTS "Only authorized admin can insert social links" ON public.social_links;
CREATE POLICY "Only authorized admin can insert social links" 
    ON public.social_links FOR INSERT 
    TO authenticated 
    WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can update social links" ON public.social_links;
DROP POLICY IF EXISTS "Only authorized admin can update social links" ON public.social_links;
CREATE POLICY "Only authorized admin can update social links" 
    ON public.social_links FOR UPDATE 
    TO authenticated 
    USING (public.is_admin()) 
    WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete social links" ON public.social_links;
DROP POLICY IF EXISTS "Only authorized admin can delete social links" ON public.social_links;
CREATE POLICY "Only authorized admin can delete social links" 
    ON public.social_links FOR DELETE 
    TO authenticated 
    USING (public.is_admin());
