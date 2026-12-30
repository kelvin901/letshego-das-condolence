-- Run this in Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.condolence_messages (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(trim(full_name)) between 2 and 90),
  message text not null check (char_length(trim(message)) between 2 and 500),
  created_at timestamptz not null default now(),
  approved boolean not null default false
);

alter table public.condolence_messages enable row level security;

-- Public visitors can only read approved messages.
drop policy if exists "Anyone can read approved condolence messages" on public.condolence_messages;
create policy "Anyone can read approved condolence messages"
on public.condolence_messages for select
to anon, authenticated
using (approved = true);

-- Public visitors can submit messages, which remain hidden until approved.
drop policy if exists "Anyone can submit a condolence message" on public.condolence_messages;
create policy "Anyone can submit a condolence message"
on public.condolence_messages for insert
to anon, authenticated
with check (
  approved = false
  and char_length(trim(full_name)) between 2 and 90
  and char_length(trim(message)) between 2 and 500
);

-- No public update or delete policy is intentionally provided.
-- Review and approve pending notes in Supabase Table Editor using an authorised account.

-- Seed the two messages already shown on the existing card.
insert into public.condolence_messages (full_name, message, approved)
select 'Peter N. Kiriro',
       'Isaiah, I am so sorry for your loss. Keeping you and your family in my thoughts and prayers.',
       true
where not exists (
  select 1 from public.condolence_messages
  where full_name = 'Peter N. Kiriro'
    and message = 'Isaiah, I am so sorry for your loss. Keeping you and your family in my thoughts and prayers.'
);

insert into public.condolence_messages (full_name, message, approved)
select 'Kelvin Waweru', 'All will be well sir.', true
where not exists (
  select 1 from public.condolence_messages
  where full_name = 'Kelvin Waweru' and message = 'All will be well sir.'
);
