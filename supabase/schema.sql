-- ============================================================================
-- GiggsDone — Supabase schema
-- Run this in: Supabase dashboard -> SQL Editor -> paste all of this -> Run.
-- Safe to re-run: uses CREATE TABLE IF NOT EXISTS and idempotent policies.
-- ============================================================================

-- Extensions ------------------------------------------------------------------
create extension if not exists "pgcrypto";

-- Enums ----------------------------------------------------------------------
do $$ begin
  create type work_type as enum ('physical', 'digital');
exception when duplicate_object then null; end $$;

do $$ begin
  create type seller_level as enum ('New Seller', 'Level 1', 'Level 2', 'Top Rated', 'GiggsDonePro');
exception when duplicate_object then null; end $$;

do $$ begin
  create type order_status as enum ('pending', 'funded', 'completed', 'cancelled');
exception when duplicate_object then null; end $$;

-- profiles (1:1 with auth.users) ---------------------------------------------
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  name        text not null default 'You',
  email       text,
  role        text not null default 'hirer' check (role in ('hirer', 'seller')),
  city        text not null default 'Bengaluru',
  work_type   work_type not null default 'physical',
  avatar_url  text,
  created_at  timestamptz not null default now()
);

-- sellers ---------------------------------------------------------------------
create table if not exists public.sellers (
  id            uuid primary key references public.profiles(id) on delete cascade,
  tagline       text,
  bio           text,
  level         seller_level not null default 'New Seller',
  verified_id   boolean not null default false,
  rating        numeric(2,1) not null default 0,
  reviews       int not null default 0,
  response_time text,
  available_now boolean not null default false,
  distance_km   numeric,
  categories    text[] not null default '{}',
  work_type     work_type not null default 'physical',
  cover         text
);

-- gigs + packages + addons ----------------------------------------------------
create table if not exists public.gigs (
  id          uuid primary key default gen_random_uuid(),
  seller_id   uuid not null references public.sellers(id) on delete cascade,
  title       text not null,
  category    text not null,
  work_type   work_type not null default 'physical',
  cover       text,
  tags        text[] not null default '{}',
  created_at  timestamptz not null default now()
);
create index if not exists gigs_seller_idx on public.gigs(seller_id);
create index if not exists gigs_category_idx on public.gigs(category);

create table if not exists public.gig_packages (
  id            uuid primary key default gen_random_uuid(),
  gig_id        uuid not null references public.gigs(id) on delete cascade,
  tier          text not null check (tier in ('Basic', 'Standard', 'Premium')),
  price         int not null check (price >= 0),
  delivery_days int not null default 1,
  scope         text
);
create index if not exists gp_gig_idx on public.gig_packages(gig_id);

create table if not exists public.gig_addons (
  id      uuid primary key default gen_random_uuid(),
  gig_id  uuid not null references public.gigs(id) on delete cascade,
  label   text not null,
  price   int not null check (price >= 0)
);
create index if not exists ga_gig_idx on public.gig_addons(gig_id);

-- jobs (posted by hirers) -----------------------------------------------------
create table if not exists public.jobs (
  id          uuid primary key default gen_random_uuid(),
  poster_id   uuid not null references public.profiles(id) on delete cascade,
  title       text not null,
  description text,
  category    text not null,
  work_type   work_type not null default 'physical',
  city        text,
  budget_min  int not null default 0,
  budget_max  int not null default 0,
  created_at  timestamptz not null default now()
);
create index if not exists jobs_poster_idx on public.jobs(poster_id);
create index if not exists jobs_category_idx on public.jobs(category);

-- job applicants ---------------------------------------------------------------
create table if not exists public.job_applicants (
  id        uuid primary key default gen_random_uuid(),
  job_id    uuid not null references public.jobs(id) on delete cascade,
  seller_id uuid not null references public.sellers(id) on delete cascade,
  quote     int not null check (quote >= 0),
  note      text,
  created_at timestamptz not null default now(),
  unique (job_id, seller_id)
);
create index if not exists ja_job_idx on public.job_applicants(job_id);

-- messages --------------------------------------------------------------------
create table if not exists public.messages (
  id         uuid primary key default gen_random_uuid(),
  job_id     uuid references public.jobs(id) on delete cascade,
  gig_id     uuid references public.gigs(id) on delete cascade,
  sender_id  uuid not null references public.profiles(id) on delete cascade,
  receiver_id uuid references public.profiles(id) on delete cascade,
  body       text not null,
  created_at timestamptz not null default now()
);
create index if not exists msg_job_idx on public.messages(job_id);

-- orders (escrow PLACEHOLDER — no real payment gateway wired yet) -------------
create table if not exists public.orders (
  id         uuid primary key default gen_random_uuid(),
  job_id     uuid references public.jobs(id) on delete cascade,
  gig_id     uuid references public.gigs(id) on delete cascade,
  buyer_id   uuid not null references public.profiles(id) on delete cascade,
  seller_id  uuid not null references public.sellers(id) on delete cascade,
  amount     int not null check (amount >= 0),
  status     order_status not null default 'pending',
  created_at timestamptz not null default now()
);

-- ============================================================================
-- ROW LEVEL SECURITY
-- Principle: public read on marketplace data; users write only their own rows.
-- ============================================================================
alter table public.profiles        enable row level security;
alter table public.sellers         enable row level security;
alter table public.gigs            enable row level security;
alter table public.gig_packages   enable row level security;
alter table public.gig_addons     enable row level security;
alter table public.jobs            enable row level security;
alter table public.job_applicants enable row level security;
alter table public.messages        enable row level security;
alter table public.orders          enable row level security;

-- Helper: current user id
create or replace function public.uid() returns uuid
  language sql stable as $$ select auth.uid() $$;

-- profiles: read all; insert/update only own row
drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles for select using (true);
drop policy if exists profiles_insert on public.profiles;
create policy profiles_insert on public.profiles for insert with check (uid() = id);
drop policy if exists profiles_update on public.profiles;
create policy profiles_update on public.profiles for update using (uid() = id);

-- sellers: public read; insert/update only own (id = auth uid)
drop policy if exists sellers_select on public.sellers;
create policy sellers_select on public.sellers for select using (true);
drop policy if exists sellers_insert on public.sellers;
create policy sellers_insert on public.sellers for insert with check (uid() = id);
drop policy if exists sellers_update on public.sellers;
create policy sellers_update on public.sellers for update using (uid() = id);

-- gigs / packages / addons: public read; write only via owning seller
drop policy if exists gigs_select on public.gigs;
create policy gigs_select on public.gigs for select using (true);
drop policy if exists gigs_insert on public.gigs;
create policy gigs_insert on public.gigs for insert with check (
  exists (select 1 from public.sellers s where s.id = uid() and s.id = gigs.seller_id));
drop policy if exists gigs_update on public.gigs;
create policy gigs_update on public.gigs for update using (
  exists (select 1 from public.sellers s where s.id = uid() and s.id = gigs.seller_id));
drop policy if exists gigs_delete on public.gigs;
create policy gigs_delete on public.gigs for delete using (
  exists (select 1 from public.sellers s where s.id = uid() and s.id = gigs.seller_id));

drop policy if exists gp_select on public.gig_packages;
create policy gp_select on public.gig_packages for select using (true);
drop policy if exists gp_write on public.gig_packages;
create policy gp_write on public.gig_packages for all using (
  exists (select 1 from public.gigs g where g.id = gig_packages.gig_id
          and exists (select 1 from public.sellers s where s.id = uid() and s.id = g.seller_id)))
  with check (
  exists (select 1 from public.gigs g where g.id = gig_packages.gig_id
          and exists (select 1 from public.sellers s where s.id = uid() and s.id = g.seller_id)));

drop policy if exists ga_select on public.gig_addons;
create policy ga_select on public.gig_addons for select using (true);
drop policy if exists ga_write on public.gig_addons;
create policy ga_write on public.gig_addons for all using (
  exists (select 1 from public.gigs g where g.id = gig_addons.gig_id
          and exists (select 1 from public.sellers s where s.id = uid() and s.id = g.seller_id)))
  with check (
  exists (select 1 from public.gigs g where g.id = gig_addons.gig_id
          and exists (select 1 from public.sellers s where s.id = uid() and s.id = g.seller_id)));

-- jobs: public read; insert/update only own (poster_id = auth uid)
drop policy if exists jobs_select on public.jobs;
create policy jobs_select on public.jobs for select using (true);
drop policy if exists jobs_insert on public.jobs;
create policy jobs_insert on public.jobs for insert with check (uid() = poster_id);
drop policy if exists jobs_update on public.jobs;
create policy jobs_update on public.jobs for update using (uid() = poster_id);
drop policy if exists jobs_delete on public.jobs;
create policy jobs_delete on public.jobs for delete using (uid() = poster_id);

-- job_applicants: public read; sellers insert their own; hirer (job owner) sees all
drop policy if exists ja_select on public.job_applicants;
create policy ja_select on public.job_applicants for select using (true);
drop policy if exists ja_insert on public.job_applicants;
create policy ja_insert on public.job_applicants for insert with check (uid() = seller_id);

-- messages: participant can read/write their own
drop policy if exists msg_select on public.messages;
create policy msg_select on public.messages for select using (uid() = sender_id or uid() = receiver_id);
drop policy if exists msg_insert on public.messages;
create policy msg_insert on public.messages for insert with check (uid() = sender_id);

-- orders: buyer/seller of the order can read; only buyer creates
drop policy if exists orders_select on public.orders;
create policy orders_select on public.orders for select using (uid() = buyer_id or uid() = seller_id);
drop policy if exists orders_insert on public.orders;
create policy orders_insert on public.orders for insert with check (uid() = buyer_id);

-- ============================================================================
-- AUTO-CREATE PROFILE ON SIGNUP
-- Reads the metadata we set during supabase.auth.signUp (name/role/city/work_type).
-- ============================================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, name, email, role, city, work_type, avatar_url)
  values (
    new.id,
    coalesce(
      new.raw_user_meta_data->>'name',
      new.raw_user_meta_data->>'full_name',
      split_part(new.email, '@', 1),
      'You'
    ),
    new.email,
    coalesce(new.raw_user_meta_data->>'role', 'hirer'),
    coalesce(new.raw_user_meta_data->>'city', 'Bengaluru'),
    coalesce(new.raw_user_meta_data->>'work_type', 'physical'),
    coalesce(new.raw_user_meta_data->>'avatar_url', new.raw_user_meta_data->>'picture')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
