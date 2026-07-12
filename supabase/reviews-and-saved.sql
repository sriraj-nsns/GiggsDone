-- ============================================================================
-- GiggsDone — reviews + saved gigs (Fiverr parity, batch 2)
-- Run in: Supabase dashboard -> SQL Editor -> paste all -> Run.
-- Safe to re-run (idempotent). Requires schema.sql + notifications-and-orders.sql first.
-- ============================================================================

-- REVIEWS ---------------------------------------------------------------------
-- One review per completed order, written by the buyer about the seller.
create table if not exists public.reviews (
  id         uuid primary key default gen_random_uuid(),
  order_id   uuid not null references public.orders(id) on delete cascade,
  seller_id  uuid not null references public.sellers(id) on delete cascade,
  buyer_id   uuid not null references public.profiles(id) on delete cascade,
  rating     int  not null check (rating between 1 and 5),
  body       text,
  created_at timestamptz not null default now(),
  unique (order_id)
);
create index if not exists reviews_seller_idx on public.reviews(seller_id);

alter table public.reviews enable row level security;

-- Public read (marketplace trust signal).
drop policy if exists reviews_select on public.reviews;
create policy reviews_select on public.reviews for select using (true);

-- Buyer may insert a review ONLY for their own completed order.
drop policy if exists reviews_insert on public.reviews;
create policy reviews_insert on public.reviews for insert with check (
  uid() = buyer_id
  and exists (
    select 1 from public.orders o
    where o.id = reviews.order_id
      and o.buyer_id = uid()
      and o.seller_id = reviews.seller_id
      and o.status = 'completed'
  )
);

-- Buyer may edit/delete their own review.
drop policy if exists reviews_update on public.reviews;
create policy reviews_update on public.reviews for update using (uid() = buyer_id);
drop policy if exists reviews_delete on public.reviews;
create policy reviews_delete on public.reviews for delete using (uid() = buyer_id);

-- Recompute the seller's aggregate rating + review count on any review change.
create or replace function public.recompute_seller_rating()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  target uuid := coalesce(new.seller_id, old.seller_id);
begin
  update public.sellers s
  set rating  = coalesce((select round(avg(r.rating)::numeric, 1) from public.reviews r where r.seller_id = target), 0),
      reviews = (select count(*) from public.reviews r where r.seller_id = target)
  where s.id = target;
  return null;
end;
$$;

drop trigger if exists reviews_recompute on public.reviews;
create trigger reviews_recompute
  after insert or update or delete on public.reviews
  for each row execute function public.recompute_seller_rating();

-- Notify the seller when they receive a review.
create or replace function public.notify_on_review()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.notifications (user_id, type, title, body, link)
  values (new.seller_id, 'system', 'New review',
          'You received a ' || new.rating || '★ review.', '/dashboard');
  return new;
end;
$$;

drop trigger if exists reviews_notify on public.reviews;
create trigger reviews_notify
  after insert on public.reviews
  for each row execute function public.notify_on_review();

-- SAVED GIGS (wishlist / favorites) ------------------------------------------
create table if not exists public.saved_gigs (
  user_id    uuid not null references public.profiles(id) on delete cascade,
  gig_id     uuid not null references public.gigs(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, gig_id)
);

alter table public.saved_gigs enable row level security;

drop policy if exists saved_select on public.saved_gigs;
create policy saved_select on public.saved_gigs for select using (uid() = user_id);
drop policy if exists saved_insert on public.saved_gigs;
create policy saved_insert on public.saved_gigs for insert with check (uid() = user_id);
drop policy if exists saved_delete on public.saved_gigs;
create policy saved_delete on public.saved_gigs for delete using (uid() = user_id);
