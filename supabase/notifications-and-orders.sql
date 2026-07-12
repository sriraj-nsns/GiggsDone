-- ============================================================================
-- GiggsDone — Notifications + Orders flow
-- Run AFTER schema.sql + schema-fix.sql (in Supabase SQL Editor -> Run).
-- Idempotent: uses IF NOT EXISTS / DROP POLICY IF EXISTS.
-- ============================================================================

-- 1) notifications ----------------------------------------------------------
create table if not exists public.notifications (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles(id) on delete cascade,
  type        text not null check (type in ('message','application','hired','order','order_update','system')),
  title       text not null,
  body        text not null,
  link        text,                 -- e.g. /messages, /dashboard, /jobs/$id
  ref_id      uuid,                 -- related order/job/message id
  read        boolean not null default false,
  created_at  timestamptz not null default now()
);
create index if not exists notif_user_idx on public.notifications(user_id, read, created_at desc);

alter table public.notifications enable row level security;
drop policy if exists notif_select on public.notifications;
create policy notif_select on public.notifications for select using (uid() = user_id);
drop policy if exists notif_update on public.notifications;
create policy notif_update on public.notifications for update using (uid() = user_id);
drop policy if exists notif_insert on public.notifications;
-- Only the DB (security definer triggers / service) inserts notifications.
create policy notif_insert on public.notifications for insert with check (false);

-- 2) orders: allow the SELLER (and buyer) to update status -----------------
-- (buyer inserts are already allowed by orders_insert.)
drop policy if exists orders_update on public.orders;
create policy orders_update on public.orders for update
  using (uid() = buyer_id or uid() = seller_id)
  with check (uid() = buyer_id or uid() = seller_id);

-- 3) helper: insert a notification (security definer so triggers can write) --
create or replace function public.insert_notification(
  p_user_id uuid,
  p_type text,
  p_title text,
  p_body text,
  p_link text default null,
  p_ref_id uuid default null
) returns void
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.notifications (user_id, type, title, body, link, ref_id)
  values (p_user_id, p_type, p_title, p_body, p_link, p_ref_id);
end;
$$;

-- 4) notify on new message --------------------------------------------------
create or replace function public.notify_on_message()
returns trigger language plpgsql
security definer set search_path = public
as $$
begin
  if new.receiver_id is not null then
    perform public.insert_notification(
      new.receiver_id,
      'message',
      'New message',
      (select name from public.profiles where id = new.sender_id) || ' messaged you',
      '/messages' ||
        case when new.job_id is not null then '?job=' || new.job_id else '' end ||
        case when new.gig_id is not null then '?gig=' || new.gig_id else '' end,
      new.id
    );
  end if;
  return new;
end;
$$;

drop trigger if exists trg_notify_on_message on public.messages;
create trigger trg_notify_on_message
  after insert on public.messages
  for each row execute function public.notify_on_message();

-- 5) notify hirer on new application ----------------------------------------
create or replace function public.notify_on_application()
returns trigger language plpgsql
security definer set search_path = public
as $$
declare
  poster uuid;
  jtitle text;
begin
  select poster_id, title into poster, jtitle from public.jobs where id = new.job_id;
  if poster is not null then
    perform public.insert_notification(
      poster,
      'application',
      'New applicant',
      (select name from public.profiles where id = new.seller_id) || ' applied to "' || jtitle || '" (quote ₹' || new.quote || ')',
      '/jobs/' || new.job_id,
      new.job_id
    );
  end if;
  return new;
end;
$$;

drop trigger if exists trg_notify_on_application on public.job_applicants;
create trigger trg_notify_on_application
  after insert on public.job_applicants
  for each row execute function public.notify_on_application();

-- 6) notify seller when hired / order status changes ------------------------
create or replace function public.notify_on_order()
returns trigger language plpgsql
security definer set search_path = public
as $$
declare
  buyer_name text;
  seller_name text;
  label text;
begin
  select name into buyer_name from public.profiles where id = new.buyer_id;
  select name into seller_name from public.profiles where id = new.seller_id;

  -- Hired / new order -> tell the seller
  if (tg_op = 'INSERT') then
    label := coalesce((select title from public.gigs where id = new.gig_id),
                      (select title from public.jobs where id = new.job_id),
                      'a job');
    perform public.insert_notification(
      new.seller_id,
      'hired',
      'You were hired!',
      buyer_name || ' hired you for "' || label || '" (₹' || new.amount || ')',
      '/dashboard',
      new.id
    );
  end if;

  -- Status transitions -> tell the other party
  if (tg_op = 'UPDATE' and old.status is distinct from new.status) then
    if new.status = 'funded' then
      perform public.insert_notification(new.seller_id, 'order_update',
        'Payment received', buyer_name || ' funded ₹' || new.amount || ' (escrow). Start the work!', '/dashboard', new.id);
    elsif new.status = 'completed' then
      perform public.insert_notification(new.seller_id, 'order_update',
        'Order completed', buyer_name || ' marked the order complete. ₹' || new.amount || ' released to you.', '/dashboard', new.id);
    elsif new.status = 'cancelled' then
      perform public.insert_notification(new.seller_id, 'order_update',
        'Order cancelled', 'The order for ₹' || new.amount || ' was cancelled.', '/dashboard', new.id);
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_notify_on_order on public.orders;
create trigger trg_notify_on_order
  after insert or update on public.orders
  for each row execute function public.notify_on_order();

-- 7) enable realtime (messages + notifications go live) ---------------------
do $$
begin
  alter publication supabase_realtime add table public.messages;
exception when duplicate_object then null; end $$;
do $$
begin
  alter publication supabase_realtime add table public.notifications;
exception when duplicate_object then null; end $$;
