-- Instagram DM Auto Reply Bot - Initial schema
-- Run this in Supabase SQL Editor to create tables.

-- Enable UUID extension if not exists
create extension if not exists "uuid-ossp";

-- Users: synced from Supabase Auth via trigger or app logic
-- We use auth.users as source of truth; this table can store extra profile data
create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  created_at timestamptz default now()
);

-- RLS
alter table public.users enable row level security;

create policy "Users can read own row"
  on public.users for select
  using (auth.uid() = id);

create policy "Users can update own row"
  on public.users for update
  using (auth.uid() = id);

-- Instagram accounts linked to users
create table if not exists public.instagram_accounts (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.users(id) on delete cascade,
  access_token text not null,
  page_id text not null,
  ig_account_id text not null,
  username text,
  bot_enabled boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(user_id)
);

alter table public.instagram_accounts enable row level security;

create policy "Users can manage own instagram_accounts"
  on public.instagram_accounts for all
  using (auth.uid() = user_id);

-- Auto-reply rules
create table if not exists public.rules (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.users(id) on delete cascade,
  keyword text not null,
  match_type text not null check (match_type in ('contains', 'exact', 'default')),
  reply_text text not null,
  priority int not null default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.rules enable row level security;

create policy "Users can manage own rules"
  on public.rules for all
  using (auth.uid() = user_id);

-- Incoming messages log
create table if not exists public.messages (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.users(id) on delete cascade,
  sender_id text not null,
  message_text text,
  replied boolean default false,
  created_at timestamptz default now()
);

alter table public.messages enable row level security;

create policy "Users can read own messages"
  on public.messages for select
  using (auth.uid() = user_id);

-- Service role can insert (for webhook)
create policy "Service role can insert messages"
  on public.messages for insert
  with check (true);

create policy "Service role can update messages"
  on public.messages for update
  using (true);

-- Trigger: create users row on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.users (id, email)
  values (new.id, new.email);
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Optional: backfill existing auth users into public.users
insert into public.users (id, email)
select id, email from auth.users
on conflict (id) do update set email = excluded.email;
