-- ArewaBiz Stage 1: administrator access policies
-- Run this in Supabase SQL Editor after confirming that public.profiles has
-- columns id (UUID) and role (text), and public.businesses has a status column.
-- Do NOT disable Row Level Security.

-- Allow an authenticated user to read their own profile (needed for admin role check).
drop policy if exists "users can read own profile" on public.profiles;
create policy "users can read own profile"
on public.profiles for select
to authenticated
using (id = auth.uid());

-- Admins can read all business registrations.
drop policy if exists "admins can read all businesses" on public.businesses;
create policy "admins can read all businesses"
on public.businesses for select
to authenticated
using (
  exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'admin'
  )
);

-- Admins can approve or reject business registrations.
drop policy if exists "admins can update business status" on public.businesses;
create policy "admins can update business status"
on public.businesses for update
to authenticated
using (
  exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'admin'
  )
)
with check (
  exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'admin'
  )
);

-- After creating/signing in with your own account, get its UUID from
-- Supabase > Authentication > Users, then run this separately:
-- update public.profiles set role = 'admin'
-- where id = 'PASTE-YOUR-OWN-USER-UUID-HERE';
