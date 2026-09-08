-- ==============================================================================
-- SUDHIR SHARMA PORTFOLIO - SUPABASE DATABASE SCHEMA & RLS POLICIES
-- Phase 2: CMS-Driven Architecture
-- ==============================================================================

-- 1. PROFILES TABLE
-- Stores primary bio, contact, and headline details for the portfolio owner.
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

-- 2. PROJECTS TABLE
-- Stores portfolio case studies and featured applications.
CREATE TABLE IF NOT EXISTS public.projects (
    id TEXT PRIMARY KEY,
    slug TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    short_description TEXT NOT NULL,
    description TEXT,
    technologies JSONB NOT NULL DEFAULT '[]'::jsonb,
    cover_image_url TEXT,
    github_url TEXT,
    demo_url TEXT,
    featured BOOLEAN DEFAULT false,
    display_order INTEGER DEFAULT 0,
    status TEXT DEFAULT 'published',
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

-- 3. PROJECT SECTIONS TABLE
-- Flexible section blocks for in-depth project case studies.
CREATE TABLE IF NOT EXISTS public.project_sections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id TEXT NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
    section_type TEXT NOT NULL,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. SKILLS TABLE
-- Categorized skills list.
CREATE TABLE IF NOT EXISTS public.skills (
    id TEXT PRIMARY KEY,
    category TEXT NOT NULL,
    name TEXT NOT NULL,
    icon TEXT,
    description TEXT,
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 5. EXPERIENCES TABLE
-- Career and professional leadership milestones.
CREATE TABLE IF NOT EXISTS public.experiences (
    id TEXT PRIMARY KEY,
    organization TEXT NOT NULL,
    role TEXT NOT NULL,
    period TEXT NOT NULL,
    start_date TEXT,
    end_date TEXT,
    description TEXT NOT NULL,
    achievements JSONB DEFAULT '[]'::jsonb,
    technologies JSONB DEFAULT '[]'::jsonb,
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 6. EDUCATION TABLE
-- Academic qualifications and engineering degrees.
CREATE TABLE IF NOT EXISTS public.education (
    id TEXT PRIMARY KEY,
    institution TEXT NOT NULL,
    degree TEXT NOT NULL,
    period TEXT NOT NULL,
    start_date TEXT,
    end_date TEXT,
    description TEXT NOT NULL,
    highlights JSONB DEFAULT '[]'::jsonb,
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 7. SOCIAL LINKS TABLE
-- External social networks and links.
CREATE TABLE IF NOT EXISTS public.social_links (
    id TEXT PRIMARY KEY,
    platform TEXT NOT NULL,
    label TEXT,
    url TEXT NOT NULL,
    icon TEXT NOT NULL,
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- Ensures public read-only access while restricting mutations to authenticated admin.
-- ==============================================================================

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.experiences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.education ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.social_links ENABLE ROW LEVEL SECURITY;

-- 1. Profiles Policies
CREATE POLICY "Public profiles are viewable by everyone" 
    ON public.profiles FOR SELECT 
    USING (true);

CREATE POLICY "Admins can insert profile" 
    ON public.profiles FOR INSERT 
    TO authenticated 
    WITH CHECK (true);

CREATE POLICY "Admins can update profile" 
    ON public.profiles FOR UPDATE 
    TO authenticated 
    USING (true) 
    WITH CHECK (true);

CREATE POLICY "Admins can delete profile" 
    ON public.profiles FOR DELETE 
    TO authenticated 
    USING (true);

-- 2. Projects Policies
CREATE POLICY "Public projects are viewable by everyone" 
    ON public.projects FOR SELECT 
    USING (status = 'published' OR auth.role() = 'authenticated');

CREATE POLICY "Admins can insert projects" 
    ON public.projects FOR INSERT 
    TO authenticated 
    WITH CHECK (true);

CREATE POLICY "Admins can update projects" 
    ON public.projects FOR UPDATE 
    TO authenticated 
    USING (true) 
    WITH CHECK (true);

CREATE POLICY "Admins can delete projects" 
    ON public.projects FOR DELETE 
    TO authenticated 
    USING (true);

-- 3. Project Sections Policies
CREATE POLICY "Public project sections are viewable by everyone" 
    ON public.project_sections FOR SELECT 
    USING (true);

CREATE POLICY "Admins can insert project sections" 
    ON public.project_sections FOR INSERT 
    TO authenticated 
    WITH CHECK (true);

CREATE POLICY "Admins can update project sections" 
    ON public.project_sections FOR UPDATE 
    TO authenticated 
    USING (true) 
    WITH CHECK (true);

CREATE POLICY "Admins can delete project sections" 
    ON public.project_sections FOR DELETE 
    TO authenticated 
    USING (true);

-- 4. Skills Policies
CREATE POLICY "Public skills are viewable by everyone" 
    ON public.skills FOR SELECT 
    USING (true);

CREATE POLICY "Admins can insert skills" 
    ON public.skills FOR INSERT 
    TO authenticated 
    WITH CHECK (true);

CREATE POLICY "Admins can update skills" 
    ON public.skills FOR UPDATE 
    TO authenticated 
    USING (true) 
    WITH CHECK (true);

CREATE POLICY "Admins can delete skills" 
    ON public.skills FOR DELETE 
    TO authenticated 
    USING (true);

-- 5. Experiences Policies
CREATE POLICY "Public experiences are viewable by everyone" 
    ON public.experiences FOR SELECT 
    USING (true);

CREATE POLICY "Admins can insert experiences" 
    ON public.experiences FOR INSERT 
    TO authenticated 
    WITH CHECK (true);

CREATE POLICY "Admins can update experiences" 
    ON public.experiences FOR UPDATE 
    TO authenticated 
    USING (true) 
    WITH CHECK (true);

CREATE POLICY "Admins can delete experiences" 
    ON public.experiences FOR DELETE 
    TO authenticated 
    USING (true);

-- 6. Education Policies
CREATE POLICY "Public education records are viewable by everyone" 
    ON public.education FOR SELECT 
    USING (true);

CREATE POLICY "Admins can insert education" 
    ON public.education FOR INSERT 
    TO authenticated 
    WITH CHECK (true);

CREATE POLICY "Admins can update education" 
    ON public.education FOR UPDATE 
    TO authenticated 
    USING (true) 
    WITH CHECK (true);

CREATE POLICY "Admins can delete education" 
    ON public.education FOR DELETE 
    TO authenticated 
    USING (true);

-- 7. Social Links Policies
CREATE POLICY "Public social links are viewable by everyone" 
    ON public.social_links FOR SELECT 
    USING (true);

CREATE POLICY "Admins can insert social links" 
    ON public.social_links FOR INSERT 
    TO authenticated 
    WITH CHECK (true);

CREATE POLICY "Admins can update social links" 
    ON public.social_links FOR UPDATE 
    TO authenticated 
    USING (true) 
    WITH CHECK (true);

CREATE POLICY "Admins can delete social links" 
    ON public.social_links FOR DELETE 
    TO authenticated 
    USING (true);

-- ==============================================================================
-- 8. CERTIFICATIONS TABLE & POLICIES
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.certifications (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    issuer TEXT NOT NULL,
    issue_date TEXT NOT NULL,
    expiry_date TEXT,
    credential_id TEXT,
    credential_url TEXT,
    certificate_image_url TEXT,
    description TEXT,
    skills JSONB DEFAULT '[]'::jsonb,
    display_order INTEGER DEFAULT 0,
    featured BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.certifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public certifications are viewable by everyone" 
    ON public.certifications FOR SELECT 
    USING (true);

CREATE POLICY "Admins can insert certifications" 
    ON public.certifications FOR INSERT 
    TO authenticated 
    WITH CHECK (true);

CREATE POLICY "Admins can update certifications" 
    ON public.certifications FOR UPDATE 
    TO authenticated 
    USING (true) 
    WITH CHECK (true);

CREATE POLICY "Admins can delete certifications" 
    ON public.certifications FOR DELETE 
    TO authenticated 
    USING (true);

-- ==============================================================================
-- STORAGE BUCKET CONFIGURATION (portfolio-assets)
-- ==============================================================================

-- Create bucket for portfolio assets if not exists
INSERT INTO storage.buckets (id, name, public)
VALUES ('portfolio-assets', 'portfolio-assets', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- Storage RLS Policies
CREATE POLICY "Public Access to portfolio-assets"
    ON storage.objects FOR SELECT
    USING (bucket_id = 'portfolio-assets');

CREATE POLICY "Authenticated users can upload to portfolio-assets"
    ON storage.objects FOR INSERT
    TO authenticated
    WITH CHECK (bucket_id = 'portfolio-assets');

CREATE POLICY "Authenticated users can update in portfolio-assets"
    ON storage.objects FOR UPDATE
    TO authenticated
    USING (bucket_id = 'portfolio-assets');

CREATE POLICY "Authenticated users can delete from portfolio-assets"
    ON storage.objects FOR DELETE
    TO authenticated
    USING (bucket_id = 'portfolio-assets');
