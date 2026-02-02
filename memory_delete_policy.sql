-- Delete Policy for shared_memories
-- Run this in Supabase SQL Editor

-- Allow users to delete memories for their couple
CREATE POLICY "Users can delete own couple memories" ON public.shared_memories
    FOR DELETE USING (
        couple_id IN (SELECT couple_id FROM public.users WHERE id = auth.uid())
    );
