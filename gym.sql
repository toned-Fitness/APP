-- Run after update.sql. Gym branding is public; only the coach who created a gym can change it.
create table if not exists gyms(slug text primary key check(slug ~ '^[a-z0-9-]{2,50}$'), name text not null check(length(name)<=40),
  logo text default '' check(length(logo)<300000), color text not null check(color ~ '^#[0-9a-fA-F]{6}$'), mood text default 'dark',
  coaches text default '' check(length(coaches)<2000), schedule text default '' check(length(schedule)<4000), owner uuid not null default auth.uid());
alter table gyms enable row level security;
revoke all on gyms from anon, authenticated;
grant select on gyms to anon, authenticated;
grant insert, update on gyms to authenticated;
drop policy if exists gym_read on gyms; drop policy if exists gym_add on gyms; drop policy if exists gym_edit on gyms;
create policy gym_read on gyms for select using (true);
create policy gym_add on gyms for insert to authenticated with check (owner=auth.uid() and exists(select 1 from public.t_app where id=auth.uid() and role='coach'));
create policy gym_edit on gyms for update to authenticated using (owner=auth.uid()) with check (owner=auth.uid());
notify pgrst, 'reload schema';
