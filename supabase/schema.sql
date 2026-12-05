-- Run this whole file once in Supabase -> SQL Editor -> New query -> Run.

create table if not exists users (
  id            uuid primary key default gen_random_uuid(),
  phone         text not null unique,
  aadhaar_path  text,
  created_at    timestamptz not null default now()
);

create table if not exists complaints (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references users(id) on delete cascade,
  body        text not null,
  image_path  text,
  status      text not null default 'pending'
              check (status in ('pending', 'in_progress', 'solved')),
  created_at  timestamptz not null default now()
);

create table if not exists solutions (
  id            uuid primary key default gen_random_uuid(),
  complaint_id  uuid not null references complaints(id) on delete cascade,
  body          text not null,
  image_path    text,
  created_at    timestamptz not null default now()
);

create index if not exists complaints_user_idx   on complaints(user_id, created_at desc);
create index if not exists complaints_status_idx on complaints(status, created_at desc);
create index if not exists solutions_complaint_idx on solutions(complaint_id, created_at);

-- Lock the tables: only the server (service_role key) can read or write.
-- No policies are created on purpose, so the public anon key can do nothing.
alter table users      enable row level security;
alter table complaints enable row level security;
alter table solutions  enable row level security;

-- Private storage bucket for Aadhaar and complaint/solution images.
-- public = false means files can only be opened through short-lived signed links.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('uploads', 'uploads', false, 5242880,
        array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;
