-- Add new profile fields to users table
-- Run this in Supabase SQL Editor

-- Relationship start date (for calculating anniversary/duration)
ALTER TABLE public.users 
ADD COLUMN IF NOT EXISTS relationship_start_date date;

-- Love type / personality type (e.g., "Boss Cat", "Loyal Dog")
ALTER TABLE public.users 
ADD COLUMN IF NOT EXISTS love_type text;

-- Comment on columns for documentation
COMMENT ON COLUMN public.users.relationship_start_date IS 'The date the couple started their relationship';
COMMENT ON COLUMN public.users.love_type IS 'User self-identified relationship personality type';
