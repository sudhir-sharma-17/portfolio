-- ==============================================================================
-- SUDHIR SHARMA PORTFOLIO - ADD PHONE & WHATSAPP TO PROFILES TABLE
-- ==============================================================================

-- Add phone and whatsapp columns to public.profiles if not exists
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS phone TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS whatsapp TEXT;
