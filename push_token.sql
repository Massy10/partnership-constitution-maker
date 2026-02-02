-- Add push_token column to users table
-- Run this in Supabase SQL Editor

ALTER TABLE public.users 
ADD COLUMN IF NOT EXISTS push_token text;

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_users_push_token ON public.users(push_token);
