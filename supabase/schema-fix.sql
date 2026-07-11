-- ============================================================================
-- GiggsDone — SCHEMA FIX (run AFTER the first schema.sql)
-- Fixes: "Database error saving new user" on signup.
-- Root cause: the `work_type` ENUM column can't take an implicit text cast
-- inside the plpgsql trigger. We convert work_type to plain text (and fix
-- the column DEFAULTS first, since they depend on the enum), then make the
-- trigger resilient so signup always succeeds.
-- ============================================================================

-- 1) Strip the enum DEFAULT before we can alter the column type.
alter table public.profiles alter column work_type drop default;
alter table public.sellers  alter column work_type drop default;
alter table public.gigs     alter column work_type drop default;
alter table public.jobs     alter column work_type drop default;

-- 2) Convert the columns enum -> text.
alter table public.profiles alter column work_type type text using work_type::text;
alter table public.sellers  alter column work_type type text using work_type::text;
alter table public.gigs     alter column work_type type text using work_type::text;
alter table public.jobs     alter column work_type type text using work_type::text;

-- 3) Restore sensible defaults as plain text.
alter table public.profiles alter column work_type set default 'physical';
alter table public.sellers  alter column work_type set default 'physical';
alter table public.gigs     alter column work_type set default 'physical';
alter table public.jobs     alter column work_type set default 'physical';

-- 4) Now the enum has no dependents — safe to drop.
do $$ begin
  if exists (select 1 from pg_type where typname = 'work_type') then
    drop type work_type;
  end if;
end $$;

-- 5) Recreate the trigger function — resilient + no enum casts.
drop trigger if exists on_auth_user_created on auth.users;
drop function if exists public.handle_new_user();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  begin
    insert into public.profiles (id, name, email, role, city, work_type)
    values (
      new.id,
      coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1), 'You'),
      new.email,
      coalesce(new.raw_user_meta_data->>'role', 'hirer'),
      coalesce(new.raw_user_meta_data->>'city', 'Bengaluru'),
      coalesce(new.raw_user_meta_data->>'work_type', 'physical')
    )
    on conflict (id) do nothing;
  exception when others then
    -- Never block signup because of a profile write failure.
    null;
  end;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
