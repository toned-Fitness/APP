-- Run once in Supabase SQL Editor, after supabase.sql and migration.sql. Includes qr.sql and plan.sql.
-- Run after supabase.sql and migration.sql (test project first). One-time, 5-minute QR codes.
create table if not exists t_qr_tokens(client_id uuid primary key references t_app(id) on delete cascade, token uuid not null unique default gen_random_uuid(), expires timestamptz not null);
alter table t_qr_tokens enable row level security;
revoke all on t_qr_tokens from anon, authenticated;
create or replace function t_qr() returns uuid language plpgsql security definer set search_path=public as $$
declare k uuid; begin
  if not exists(select 1 from t_app where id=auth.uid() and role='client') then raise exception 'Clients only'; end if;
  insert into t_qr_tokens(client_id,expires) values(auth.uid(),now()+interval '5 minutes')
    on conflict(client_id) do update set token=gen_random_uuid(), expires=excluded.expires returning token into k;
  return k; end $$;
create or replace function t_claim(t uuid) returns uuid language plpgsql security definer set search_path=public as $$
declare k uuid; begin
  if not exists(select 1 from t_app where id=auth.uid() and role='coach') then raise exception 'Coaches only'; end if;
  delete from t_qr_tokens where token=t and expires>now() returning client_id into k;
  if k is not null then update t_app set coach_id=auth.uid(), note=null where id=k; end if;
  return k; end $$;
revoke execute on function t_qr(), t_claim(uuid) from public, anon;
grant execute on function t_qr(), t_claim(uuid) to authenticated;
-- Run after supabase.sql and migration.sql. Coach writes the plan; the client can only read it.
create table if not exists client_plans(client_id uuid primary key references t_app(id) on delete cascade, plan jsonb not null default '{}', updated_at timestamptz not null default now());
alter table client_plans enable row level security;
revoke all on client_plans from anon, authenticated;
grant select, insert, update on client_plans to authenticated;
drop policy if exists plan_own on client_plans; drop policy if exists plan_coach on client_plans;
create policy plan_own on client_plans for select to authenticated using (client_id=auth.uid());
create policy plan_coach on client_plans for all to authenticated
  using (exists(select 1 from public.t_app a where a.id=client_id and a.coach_id=auth.uid()))
  with check (exists(select 1 from public.t_app a where a.id=client_id and a.coach_id=auth.uid()));
-- shared barcode products added by users
create table if not exists foods(barcode text primary key, name text not null, k numeric not null, p numeric, c numeric, f numeric, added_by uuid default auth.uid());
alter table foods enable row level security;
revoke all on foods from anon, authenticated;
grant select, insert on foods to authenticated;
drop policy if exists foods_read on foods; drop policy if exists foods_add on foods;
create policy foods_read on foods for select to authenticated using (true);
create policy foods_add on foods for insert to authenticated with check (added_by=auth.uid());
-- coach signup needs a gym invite code
create table if not exists t_invites(code text primary key);
alter table t_invites enable row level security;
revoke all on t_invites from anon, authenticated;
create or replace function t_coach(c text) returns boolean language plpgsql security definer set search_path=public as $$ begin
  if not exists(select 1 from t_invites where code=trim(c)) then return false; end if;
  update t_app set role='coach' where id=auth.uid(); return found; end $$;
revoke execute on function t_coach(text) from public, anon;
grant execute on function t_coach(text) to authenticated;
-- CHANGE this code, then give it only to your coaches
insert into t_invites values('CHANGE-ME-'||substr(md5(gen_random_uuid()::text),1,8)) on conflict do nothing;
select code as coach_invite_code from t_invites;
notify pgrst, 'reload schema';
