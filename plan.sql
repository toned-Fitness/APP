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
