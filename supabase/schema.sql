-- ==============================================================================
-- SUDHIR SHARMA PORTFOLIO - COMPLETE PRODUCTION DATABASE SCHEMA & STRICT RLS
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. EXTENSIONS
-- ------------------------------------------------------------------------------
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ------------------------------------------------------------------------------
-- 2. PORTFOLIO TABLES (CREATE IF NOT EXISTS)
-- ------------------------------------------------------------------------------

-- 1. Profiles Table
CREATE TABLE IF NOT EXISTS public.profiles (
    id TEXT PRIMARY KEY DEFAULT 'primary-profile',
    name TEXT NOT NULL,
    headline TEXT NOT NULL,
    supporting_text TEXT,
    bio TEXT NOT NULL,
    location TEXT NOT NULL,
    email TEXT NOT NULL,
    profile_image_url TEXT,
    resume_url TEXT,
    github_url TEXT,
    linkedin_url TEXT,
    status TEXT DEFAULT 'Available for high-impact roles & collaborations',
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Projects Table
CREATE TABLE IF NOT EXISTS public.projects (
    id TEXT PRIMARY KEY,
    slug TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    short_description TEXT NOT NULL,
    description TEXT,
    category TEXT NOT NULL,
    technologies JSONB NOT NULL DEFAULT '[]'::jsonb,
    cover_image_url TEXT,
    github_url TEXT,
    demo_url TEXT,
    featured BOOLEAN DEFAULT false NOT NULL,
    display_order INTEGER DEFAULT 0 NOT NULL,
    status TEXT DEFAULT 'published' NOT NULL,
    published BOOLEAN DEFAULT true NOT NULL,
    type TEXT DEFAULT 'generic',
    accent_color TEXT DEFAULT '#6366F1',
    overview TEXT,
    problem TEXT,
    approach TEXT,
    implementation JSONB DEFAULT '[]'::jsonb,
    key_outcomes JSONB DEFAULT '[]'::jsonb,
    architecture_flow JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Project Sections Table
CREATE TABLE IF NOT EXISTS public.project_sections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id TEXT NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
    section_type TEXT NOT NULL,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    display_order INTEGER DEFAULT 0 NOT NULL,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Skills Table
CREATE TABLE IF NOT EXISTS public.skills (
    id TEXT PRIMARY KEY,
    category TEXT NOT NULL,
    name TEXT NOT NULL,
    icon TEXT,
    description TEXT,
    display_order INTEGER DEFAULT 0 NOT NULL,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 5. Certifications Table
CREATE TABLE IF NOT EXISTS public.certifications (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    issuer TEXT NOT NULL,
    description TEXT,
    issue_date TEXT NOT NULL,
    expiry_date TEXT,
    credential_id TEXT,
    credential_url TEXT,
    certificate_image_url TEXT,
    skills JSONB DEFAULT '[]'::jsonb,
    display_order INTEGER DEFAULT 0 NOT NULL,
    featured BOOLEAN DEFAULT false NOT NULL,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 6. Experiences Table
CREATE TABLE IF NOT EXISTS public.experiences (
    id TEXT PRIMARY KEY,
    organization TEXT NOT NULL,
    role TEXT NOT NULL,
    description TEXT NOT NULL,
    period TEXT,
    start_date TEXT,
    end_date TEXT,
    achievements JSONB DEFAULT '[]'::jsonb,
    technologies JSONB DEFAULT '[]'::jsonb,
    display_order INTEGER DEFAULT 0 NOT NULL,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 7. Education Table
CREATE TABLE IF NOT EXISTS public.education (
    id TEXT PRIMARY KEY,
    institution TEXT NOT NULL,
    degree TEXT NOT NULL,
    description TEXT NOT NULL,
    period TEXT,
    start_date TEXT,
    end_date TEXT,
    highlights JSONB DEFAULT '[]'::jsonb,
    display_order INTEGER DEFAULT 0 NOT NULL,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 8. Social Links Table
CREATE TABLE IF NOT EXISTS public.social_links (
    id TEXT PRIMARY KEY,
    platform TEXT NOT NULL,
    label TEXT,
    url TEXT NOT NULL,
    icon TEXT,
    display_order INTEGER DEFAULT 0 NOT NULL,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ------------------------------------------------------------------------------
-- 3. INDEXES
-- ------------------------------------------------------------------------------

-- Projects Indexes
CREATE INDEX IF NOT EXISTS idx_projects_slug ON public.projects(slug);
CREATE INDEX IF NOT EXISTS idx_projects_display_order ON public.projects(display_order);
CREATE INDEX IF NOT EXISTS idx_projects_status ON public.projects(status);
CREATE INDEX IF NOT EXISTS idx_projects_published ON public.projects(published);
CREATE INDEX IF NOT EXISTS idx_projects_featured ON public.projects(featured);
CREATE INDEX IF NOT EXISTS idx_projects_category ON public.projects(category);

-- Project Sections Indexes
CREATE INDEX IF NOT EXISTS idx_project_sections_project_id ON public.project_sections(project_id);
CREATE INDEX IF NOT EXISTS idx_project_sections_display_order ON public.project_sections(display_order);

-- Skills Indexes
CREATE INDEX IF NOT EXISTS idx_skills_category ON public.skills(category);
CREATE INDEX IF NOT EXISTS idx_skills_display_order ON public.skills(display_order);

-- Certifications Indexes
CREATE INDEX IF NOT EXISTS idx_certifications_display_order ON public.certifications(display_order);
CREATE INDEX IF NOT EXISTS idx_certifications_featured ON public.certifications(featured);

-- Experiences Indexes
CREATE INDEX IF NOT EXISTS idx_experiences_display_order ON public.experiences(display_order);

-- Education Indexes
CREATE INDEX IF NOT EXISTS idx_education_display_order ON public.education(display_order);

-- Social Links Indexes
CREATE INDEX IF NOT EXISTS idx_social_links_display_order ON public.social_links(display_order);

-- ------------------------------------------------------------------------------
-- 4. AUTO-UPDATE TIMESTAMP FUNCTION & TRIGGERS
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = timezone('utc'::text, now());
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_profiles_updated_at ON public.profiles;
CREATE TRIGGER trigger_profiles_updated_at
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trigger_projects_updated_at ON public.projects;
CREATE TRIGGER trigger_projects_updated_at
    BEFORE UPDATE ON public.projects
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trigger_project_sections_updated_at ON public.project_sections;
CREATE TRIGGER trigger_project_sections_updated_at
    BEFORE UPDATE ON public.project_sections
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trigger_skills_updated_at ON public.skills;
CREATE TRIGGER trigger_skills_updated_at
    BEFORE UPDATE ON public.skills
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trigger_certifications_updated_at ON public.certifications;
CREATE TRIGGER trigger_certifications_updated_at
    BEFORE UPDATE ON public.certifications
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trigger_experiences_updated_at ON public.experiences;
CREATE TRIGGER trigger_experiences_updated_at
    BEFORE UPDATE ON public.experiences
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trigger_education_updated_at ON public.education;
CREATE TRIGGER trigger_education_updated_at
    BEFORE UPDATE ON public.education
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trigger_social_links_updated_at ON public.social_links;
CREATE TRIGGER trigger_social_links_updated_at
    BEFORE UPDATE ON public.social_links
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ------------------------------------------------------------------------------
-- 5. ADMIN USERS TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.admin_users (
    user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ------------------------------------------------------------------------------
-- 6. IS_ADMIN() SECURITY DEFINER FUNCTION
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.admin_users WHERE user_id = auth.uid()
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- ------------------------------------------------------------------------------
-- 7. ENABLE ROW LEVEL SECURITY (RLS) ON ALL TABLES
-- ------------------------------------------------------------------------------
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.experiences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.education ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.social_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

-- ------------------------------------------------------------------------------
-- 8. PUBLIC SELECT POLICIES & ADMIN_USERS PRIVATE SELECT
-- ------------------------------------------------------------------------------

-- Admin Users (Private, visible only to self if authenticated)
DROP POLICY IF EXISTS "Admins can view admin_users" ON public.admin_users;
CREATE POLICY "Admins can view admin_users"
    ON public.admin_users FOR SELECT
    TO authenticated
    USING (user_id = auth.uid());

-- 1. Profiles: Public Read
DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON public.profiles;
CREATE POLICY "Public profiles are viewable by everyone" 
    ON public.profiles FOR SELECT 
    USING (true);

-- 2. Projects: Public Read for published; Admin can see all
DROP POLICY IF EXISTS "Public projects are viewable by everyone" ON public.projects;
CREATE POLICY "Public projects are viewable by everyone" 
    ON public.projects FOR SELECT 
    USING (status = 'published' OR published = true OR public.is_admin());

-- 3. Project Sections: Public Read
DROP POLICY IF EXISTS "Public project sections are viewable by everyone" ON public.project_sections;
CREATE POLICY "Public project sections are viewable by everyone" 
    ON public.project_sections FOR SELECT 
    USING (true);

-- 4. Skills: Public Read
DROP POLICY IF EXISTS "Public skills are viewable by everyone" ON public.skills;
CREATE POLICY "Public skills are viewable by everyone" 
    ON public.skills FOR SELECT 
    USING (true);

-- 5. Certifications: Public Read
DROP POLICY IF EXISTS "Public certifications are viewable by everyone" ON public.certifications;
CREATE POLICY "Public certifications are viewable by everyone" 
    ON public.certifications FOR SELECT 
    USING (true);

-- 6. Experiences: Public Read
DROP POLICY IF EXISTS "Public experiences are viewable by everyone" ON public.experiences;
CREATE POLICY "Public experiences are viewable by everyone" 
    ON public.experiences FOR SELECT 
    USING (true);

-- 7. Education: Public Read
DROP POLICY IF EXISTS "Public education records are viewable by everyone" ON public.education;
CREATE POLICY "Public education records are viewable by everyone" 
    ON public.education FOR SELECT 
    USING (true);

-- 8. Social Links: Public Read
DROP POLICY IF EXISTS "Public social links are viewable by everyone" ON public.social_links;
CREATE POLICY "Public social links are viewable by everyone" 
    ON public.social_links FOR SELECT 
    USING (true);

-- ------------------------------------------------------------------------------
-- 9. STRICT ADMIN-ONLY MUTATION POLICIES (INSERT / UPDATE / DELETE)
-- ------------------------------------------------------------------------------

-- 1. Profiles Mutations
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

-- 2. Projects Mutations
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

-- 3. Project Sections Mutations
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

-- 4. Skills Mutations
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

-- 5. Certifications Mutations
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

-- 6. Experiences Mutations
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

-- 7. Education Mutations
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

-- 8. Social Links Mutations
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
