-- ==============================================================================
-- SUDHIR SHARMA PORTFOLIO - SUPABASE DATABASE MIGRATION
-- Sync extended Hero, Availability, About, and Visual Editor settings across devices
-- ==============================================================================

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS nav_subtitle TEXT,
  ADD COLUMN IF NOT EXISTS hero_image_url TEXT,
  ADD COLUMN IF NOT EXISTS settings JSONB NOT NULL DEFAULT '{}'::jsonb;
