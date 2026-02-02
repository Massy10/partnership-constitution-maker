-- RPC Function to atomicially handle connection approval
-- Run this in Supabase SQL Editor

create or replace function confirm_connection(request_id uuid)
returns void
language plpgsql
security definer
as $$
declare
  target_request record;
  new_couple_id uuid;
  my_invite_code text;
begin
  -- 1. Get the request and verify it targets the current user
  select invite_code into my_invite_code from public.users where id = auth.uid();
  
  select * into target_request
  from public.connection_requests
  where id = request_id
    and status = 'pending';
    
  if not found then
    raise exception 'Request not found or already processed';
  end if;

  if target_request.target_invite_code <> my_invite_code then
    raise exception 'Not authorized to approve this request';
  end if;

  -- 2. Create the Couple
  insert into public.couples default values
  returning id into new_couple_id;

  -- 3. Update Status
  update public.connection_requests
  set status = 'approved'
  where id = request_id;

  -- 4. Link Users
  -- Update Sender
  update public.users
  set couple_id = new_couple_id
  where id = target_request.sender_id;

  -- Update Receiver (Me)
  update public.users
  set couple_id = new_couple_id
  where id = auth.uid();

end;
$$;
