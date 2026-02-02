-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. Create Tables
-- Table: couples
create table public.couples (
  id uuid primary key default gen_random_uuid(),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Table: users
-- Note: invite_code uses "C" collation for case-sensitivity as requested (though standard text in PG is already case-sensitive, this is explicit).
create table public.users (
  id uuid references auth.users on delete cascade primary key,
  couple_id uuid references public.couples(id),
  invite_code text collate "C" unique not null,
  full_name text,
  avatar_url text,
  mbti text,
  mood_score int, -- Recent mood score
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  constraint users_invite_code_length check (char_length(invite_code) = 10)
);

-- Table: connection_requests
create table public.connection_requests (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid references public.users(id) not null,
  target_invite_code text collate "C" not null,
  status text check (status in ('pending', 'approved', 'rejected')) default 'pending',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Table: private_chats
create table public.private_chats (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid references public.couples(id) not null,
  sender_id uuid references public.users(id) not null,
  message text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Table: shared_memories
-- Implements "Analyze & Discard" policy: Only text analysis is saved.
create table public.shared_memories (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid references public.couples(id) not null,
  analysis_text text not null,
  tags text[],
  location_type text,
  vibe text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Table: missions
create table public.missions (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid references public.couples(id) not null,
  title text not null,
  description text,
  status text check (status in ('pending', 'in_progress', 'completed')) default 'pending',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Row Level Security (RLS) Policies
-- Enable RLS on all tables
alter table public.couples enable row level security;
alter table public.users enable row level security;
alter table public.connection_requests enable row level security;
alter table public.private_chats enable row level security;
alter table public.shared_memories enable row level security;
alter table public.missions enable row level security;

-- Helper function to get current user's couple_id
create or replace function get_auth_couple_id()
returns uuid language sql security definer as $$
  select couple_id from public.users where id = auth.uid();
$$;

-- Policies for 'couples'
create policy "Users can view their own couple"
on public.couples
for select
using (
  id = get_auth_couple_id()
);

-- Policies for 'users'
create policy "Users can view their own profile"
on public.users
for select
using (
  auth.uid() = id
);

create policy "Users can view their partner's profile"
on public.users
for select
using (
  couple_id = get_auth_couple_id() and couple_id is not null
);

create policy "Users can update their own profile"
on public.users
for update
using (
  auth.uid() = id
);

create policy "Users can insert their own profile"
on public.users
for insert
with check (
  auth.uid() = id
);

-- Policies for 'connection_requests'
-- Sender can view/create requests.
create policy "Users can view requests they sent"
on public.connection_requests
for select
using (
  auth.uid() = sender_id
);

create policy "Users can create requests"
on public.connection_requests
for insert
with check (
  auth.uid() = sender_id
);

-- Receiver can view requests targeting their invite code.
create policy "Users can view requests targeting them"
on public.connection_requests
for select
using (
  target_invite_code = (select invite_code from public.users where id = auth.uid())
);

create policy "Target users can update status of requests"
on public.connection_requests
for update
using (
  target_invite_code = (select invite_code from public.users where id = auth.uid())
);

-- Policies for 'private_chats'
create policy "Users can view chats in their couple"
on public.private_chats
for select
using (
  couple_id = get_auth_couple_id()
);

create policy "Users can insert chats in their couple"
on public.private_chats
for insert
with check (
  couple_id = get_auth_couple_id()
  and sender_id = auth.uid()
);

-- Policies for 'shared_memories'
create policy "Users can view memories in their couple"
on public.shared_memories
for select
using (
  couple_id = get_auth_couple_id()
);

create policy "Users can insert memories in their couple"
on public.shared_memories
for insert
with check (
  couple_id = get_auth_couple_id()
);

-- Policies for 'missions'
create policy "Users can view missions in their couple"
on public.missions
for select
using (
  couple_id = get_auth_couple_id()
);

create policy "Users can update missions in their couple"
on public.missions
for update
using (
  couple_id = get_auth_couple_id()
);

-- 3. Storage Buckets (Optional: strict rule is NO permanent image storage)
-- But we might need a bucket for temporary holding if Edge Function reads from Storage, 
-- or if avatars are allowed.
-- For now, per "Analyze & Discard", we might send base64 or upload to a 'temp' bucket with strict expiry.
-- Let's create an 'avatars' bucket for user profiles though, unrelated to the memory photos.
insert into storage.buckets (id, name, public) 
values ('avatars', 'avatars', true)
on conflict do nothing;

create policy "Avatar images are publicly accessible"
on storage.objects for select
using ( bucket_id = 'avatars' );

create policy "Users can upload their own avatar"
on storage.objects for insert
with check (
  bucket_id = 'avatars' 
  and auth.uid()::text = (storage.foldername(name))[1]
);

-- End of Schema
