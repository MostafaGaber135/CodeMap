-- CodeMap: saved progress for learners who sign in.
--
-- One row per person holds the same document the browser saves (src/interview/storage/schema.ts).
-- Everything here is new and has its own name. No other table is read or changed.
-- It is safe to run this file more than once.

create table if not exists public.learner_data (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  data jsonb not null,
  -- Raised by the trigger below with every save, so a device notices that another one saved first.
  version bigint not null default 1,
  saved_at timestamptz not null default now(),
  constraint learner_data_is_object check (jsonb_typeof(data) = 'object'),
  -- 2 MB. All questions and challenges with full notes and code stay below it.
  constraint learner_data_size check (octet_length(data::text) <= 2097152)
);

comment on table public.learner_data is 'CodeMap: one learner''s answers, reviews, notes, code and mock interviews.';

-- The database sets the version and the time, whatever the browser sends.
create or replace function public.learner_data_stamp()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.version := case when tg_op = 'UPDATE' then old.version + 1 else 1 end;
  new.saved_at := now();
  return new;
end;
$$;

revoke all on function public.learner_data_stamp() from public, anon, authenticated;

drop trigger if exists learner_data_stamp on public.learner_data;
create trigger learner_data_stamp
  before insert or update on public.learner_data
  for each row execute function public.learner_data_stamp();

-- Each person reaches only their own row. Visitors who are not signed in reach nothing.
alter table public.learner_data enable row level security;

revoke all on table public.learner_data from public, anon, authenticated;
grant select on table public.learner_data to authenticated;
-- Only the document can be written: not the owner, the version or the time.
grant insert (data), update (data) on table public.learner_data to authenticated;

drop policy if exists "Learners read their own data" on public.learner_data;
create policy "Learners read their own data" on public.learner_data
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "Learners add their own data" on public.learner_data;
create policy "Learners add their own data" on public.learner_data
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "Learners change their own data" on public.learner_data;
create policy "Learners change their own data" on public.learner_data
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- "Delete my account and data". Deleting the user also deletes the row above. The function that
-- has the right to do it is in a schema the API does not show. It takes no arguments and only ever
-- deletes the person who calls it.
create schema if not exists codemap_private;
revoke all on schema codemap_private from public, anon, authenticated;
grant usage on schema codemap_private to authenticated;

create or replace function codemap_private.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller uuid := auth.uid();
begin
  if caller is null then
    raise exception 'not signed in' using errcode = '42501';
  end if;
  delete from auth.users where id = caller;
end;
$$;

create or replace function public.delete_my_account()
returns void
language sql
security invoker
set search_path = ''
as $$
  select codemap_private.delete_my_account();
$$;

revoke all on function codemap_private.delete_my_account() from public, anon, authenticated;
revoke all on function public.delete_my_account() from public, anon, authenticated;
grant execute on function codemap_private.delete_my_account() to authenticated;
grant execute on function public.delete_my_account() to authenticated;
