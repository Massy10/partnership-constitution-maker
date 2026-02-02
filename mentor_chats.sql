-- Mentor Chats table for AI conversation history
-- Run this in Supabase SQL Editor

create table if not exists public.mentor_chats (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid references public.couples(id) not null,
  sender_type text check (sender_type in ('user', 'ai')) not null,
  message text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.mentor_chats enable row level security;

-- Policies for mentor_chats
create policy "Users can view mentor chats in their couple"
on public.mentor_chats
for select
using (
  couple_id = get_auth_couple_id()
);

create policy "Users can insert mentor chats in their couple"
on public.mentor_chats
for insert
with check (
  couple_id = get_auth_couple_id()
);
