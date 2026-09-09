-- ==============================================================================
-- SUDHIR SHARMA PORTFOLIO - SUPABASE STORAGE BUCKET CONFIGURATION
-- Phase 5.4: Create portfolio-assets Bucket & Configure Strict Storage RLS
-- ==============================================================================

-- 1. Create the 'portfolio-assets' public storage bucket
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'portfolio-assets',
    'portfolio-assets',
    true,
    10485760, -- 10MB limit
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml', 'application/pdf']
)
ON CONFLICT (id) DO UPDATE SET 
    public = true,
    file_size_limit = 10485760,
    allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml', 'application/pdf'];

-- 2. Storage RLS Policies on storage.objects

-- A. Public read access to portfolio-assets
DROP POLICY IF EXISTS "Public Access to portfolio-assets" ON storage.objects;
CREATE POLICY "Public Access to portfolio-assets"
    ON storage.objects FOR SELECT
    USING (bucket_id = 'portfolio-assets');

-- B. Strict Admin-only Upload/Insert to portfolio-assets
DROP POLICY IF EXISTS "Authenticated users can upload to portfolio-assets" ON storage.objects;
DROP POLICY IF EXISTS "Only admin can upload to portfolio-assets" ON storage.objects;
CREATE POLICY "Only admin can upload to portfolio-assets"
    ON storage.objects FOR INSERT
    TO authenticated
    WITH CHECK (bucket_id = 'portfolio-assets' AND public.is_admin());

-- C. Strict Admin-only Update in portfolio-assets
DROP POLICY IF EXISTS "Authenticated users can update in portfolio-assets" ON storage.objects;
DROP POLICY IF EXISTS "Only admin can update in portfolio-assets" ON storage.objects;
CREATE POLICY "Only admin can update in portfolio-assets"
    ON storage.objects FOR UPDATE
    TO authenticated
    USING (bucket_id = 'portfolio-assets' AND public.is_admin())
    WITH CHECK (bucket_id = 'portfolio-assets' AND public.is_admin());

-- D. Strict Admin-only Delete from portfolio-assets
DROP POLICY IF EXISTS "Authenticated users can delete from portfolio-assets" ON storage.objects;
DROP POLICY IF EXISTS "Only admin can delete from portfolio-assets" ON storage.objects;
CREATE POLICY "Only admin can delete from portfolio-assets"
    ON storage.objects FOR DELETE
    TO authenticated
    USING (bucket_id = 'portfolio-assets' AND public.is_admin());
