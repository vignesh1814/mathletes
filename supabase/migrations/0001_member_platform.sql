-- Mathletes member platform: profiles, join requests, contact messages,
-- project/article submissions with review, and event RSVPs.
-- Every table has row level security; the browser only ever uses the anon key.

create extension if not exists pgcrypto;

do $$ begin
  create type public.member_role as enum ('member', 'core', 'alumni', 'admin');
exception when duplicate_object then null; end $$;

-- ---------- profiles ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  email text not null,
  name text not null default '' check (char_length(name) <= 120),
  branch text not null default '' check (char_length(branch) <= 120),
  year int check (year between 1 and 4),
  role public.member_role not null default 'member',
  position text check (char_length(position) <= 80),
  team text check (char_length(team) <= 40),
  bio text check (char_length(bio) <= 600),
  photo text check (photo ~ '^https://'),
  links jsonb not null default '{}'::jsonb,
  public boolean not null default false,
  created_at timestamptz not null default now()
);

create or replace function public.my_role() returns public.member_role
language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid()
$$;

create or replace function public.is_reviewer() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(public.my_role() in ('core', 'admin'), false)
$$;

alter table public.profiles enable row level security;

drop policy if exists "profiles readable" on public.profiles;
create policy "profiles readable" on public.profiles for select
  using (public or id = auth.uid() or public.is_reviewer());

drop policy if exists "edit own profile" on public.profiles;
create policy "edit own profile" on public.profiles for update
  using (id = auth.uid()) with check (id = auth.uid());

-- members may edit only these columns; role, position and team are set by admins
revoke update on public.profiles from authenticated, anon;
grant update (name, branch, year, bio, photo, links, public) on public.profiles to authenticated;

create or replace function public.set_role(target uuid, new_role public.member_role) returns void
language plpgsql security definer set search_path = public as $$
begin
  if public.my_role() is distinct from 'admin' then
    raise exception 'Only admins can change roles';
  end if;
  if target = auth.uid() and new_role <> 'admin' then
    raise exception 'You cannot remove your own admin role';
  end if;
  update public.profiles set role = new_role where id = target;
end $$;

-- ---------- join requests ----------
create table if not exists public.join_requests (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 120),
  email text not null check (email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  branch text not null check (char_length(branch) between 1 and 120),
  year text not null check (year in ('1', '2', '3', '4')),
  onramp text check (onramp is null or onramp ~ '^https?://'),
  consent boolean not null check (consent),
  status text not null default 'pending' check (status in ('pending', 'approved', 'declined')),
  created_at timestamptz not null default now()
);
alter table public.join_requests enable row level security;
drop policy if exists "anyone can ask to join" on public.join_requests;
create policy "anyone can ask to join" on public.join_requests for insert to anon, authenticated
  with check (status = 'pending');
drop policy if exists "reviewers read requests" on public.join_requests;
create policy "reviewers read requests" on public.join_requests for select using (public.is_reviewer());
drop policy if exists "reviewers decide requests" on public.join_requests;
create policy "reviewers decide requests" on public.join_requests for update using (public.is_reviewer());

-- new auth user: create the profile, filling it from an approved join request
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare jr public.join_requests;
begin
  select * into jr from public.join_requests
    where lower(email) = lower(new.email) and status = 'approved'
    order by created_at desc limit 1;
  insert into public.profiles (id, email, name, branch, year)
  values (new.id, new.email, coalesce(jr.name, split_part(new.email, '@', 1)), coalesce(jr.branch, ''), jr.year::int);
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- contact messages ----------
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 120),
  email text not null check (email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  topic text not null default 'General' check (topic in ('General', 'Sessions and workshops', 'Collaboration', 'Joining')),
  message text not null check (char_length(message) between 10 and 2000),
  status text not null default 'new' check (status in ('new', 'replied', 'archived')),
  created_at timestamptz not null default now()
);
alter table public.messages enable row level security;
drop policy if exists "anyone can write" on public.messages;
create policy "anyone can write" on public.messages for insert to anon, authenticated with check (status = 'new');
drop policy if exists "reviewers read messages" on public.messages;
create policy "reviewers read messages" on public.messages for select using (public.is_reviewer());
drop policy if exists "reviewers triage messages" on public.messages;
create policy "reviewers triage messages" on public.messages for update using (public.is_reviewer());

-- ---------- submissions ----------
create table if not exists public.submissions (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('project', 'article')),
  title text not null check (char_length(title) between 4 and 140),
  summary text not null check (char_length(summary) between 20 and 400),
  body text not null default '' check (char_length(body) <= 20000),
  toolboxes text[] not null default '{}',
  repo text check (repo is null or repo ~ '^https://'),
  author_id uuid not null default auth.uid() references public.profiles on delete cascade,
  author_name text not null default '',
  status text not null default 'pending' check (status in ('pending', 'approved', 'changes')),
  review_note text check (char_length(review_note) <= 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.submissions enable row level security;
drop policy if exists "read published or own" on public.submissions;
create policy "read published or own" on public.submissions for select
  using (status = 'approved' or author_id = auth.uid() or public.is_reviewer());
drop policy if exists "members submit" on public.submissions;
create policy "members submit" on public.submissions for insert to authenticated
  with check (author_id = auth.uid() and status = 'pending' and review_note is null);
drop policy if exists "reviewers review" on public.submissions;
create policy "reviewers review" on public.submissions for update using (public.is_reviewer());

create or replace function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
drop trigger if exists submissions_touch on public.submissions;
create trigger submissions_touch before update on public.submissions
  for each row execute function public.touch_updated_at();

-- ---------- RSVPs ----------
create table if not exists public.rsvps (
  event text not null check (char_length(event) <= 120),
  user_id uuid not null default auth.uid() references public.profiles on delete cascade,
  created_at timestamptz not null default now(),
  primary key (event, user_id)
);
alter table public.rsvps enable row level security;
drop policy if exists "own rsvps" on public.rsvps;
create policy "own rsvps" on public.rsvps for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- counts only, no names: runs as the view owner so anyone can read totals
create or replace view public.rsvp_counts as
  select event, count(*)::int as going from public.rsvps group by event;
grant select on public.rsvp_counts to anon, authenticated;
