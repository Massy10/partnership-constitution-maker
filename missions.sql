-- Missions Table
-- Run this in Supabase SQL Editor

CREATE TABLE IF NOT EXISTS public.missions (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    couple_id uuid REFERENCES public.couples(id) ON DELETE CASCADE NOT NULL,
    title text NOT NULL,
    description text,
    status text DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed')),
    created_at timestamptz DEFAULT now(),
    completed_at timestamptz
);

-- Enable RLS
ALTER TABLE public.missions ENABLE ROW LEVEL SECURITY;

-- Users can view missions for their couple
CREATE POLICY "Users can view own couple missions" ON public.missions
    FOR SELECT USING (
        couple_id IN (SELECT couple_id FROM public.users WHERE id = auth.uid())
    );

-- Users can update missions for their couple
CREATE POLICY "Users can update own couple missions" ON public.missions
    FOR UPDATE USING (
        couple_id IN (SELECT couple_id FROM public.users WHERE id = auth.uid())
    );

-- Users can insert missions for their couple
CREATE POLICY "Users can insert own couple missions" ON public.missions
    FOR INSERT WITH CHECK (
        couple_id IN (SELECT couple_id FROM public.users WHERE id = auth.uid())
    );

-- Index for faster queries
CREATE INDEX IF NOT EXISTS idx_missions_couple_status ON public.missions(couple_id, status);
