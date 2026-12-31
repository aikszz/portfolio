-- Run once in the Supabase SQL editor.

create table if not exists public.guestbook (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(name) between 1 and 60),
  message     text not null check (char_length(message) between 1 and 500),
  avatar_url  text,
  created_at  timestamptz not null default now(),
  is_hidden   boolean not null default false   -- set true to moderate a comment
);

create index if not exists guestbook_newest_idx
  on public.guestbook (created_at desc) where not is_hidden;

create table if not exists public.contact_messages (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(name) between 1 and 60),
  email       text not null check (char_length(email) <= 254),
  message     text not null check (char_length(message) between 1 and 2000),
  created_at  timestamptz not null default now()
);

-- Row Level Security with no policies: browsers (anon/authenticated) get no
-- access. Only the server, using the secret key, can read or write.
alter table public.guestbook enable row level security;
alter table public.contact_messages enable row level security;

revoke all on public.guestbook, public.contact_messages from anon, authenticated;
grant select, insert, update, delete on public.guestbook, public.contact_messages to service_role;

-- Public-read bucket for avatars. No upload policy, so only the server can write.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 1048576, array['image/png','image/jpeg','image/webp'])
on conflict (id) do nothing;
