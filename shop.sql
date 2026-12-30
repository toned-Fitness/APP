-- Run after gym.sql: shop, memberships and renewal reminders.
alter table gyms add column if not exists whatsapp text default '', add column if not exists offer text default '';
create table if not exists products(id uuid primary key default gen_random_uuid(), gym text not null references gyms(slug) on delete cascade, name text not null check(length(name)<=80),
  category text default '', price numeric not null check(price>0), old_price numeric, description text default '' check(length(description)<3000),
  photo text default '' check(length(photo)<300000), in_stock boolean not null default true);
alter table products enable row level security;
revoke all on products from anon, authenticated;
grant select on products to anon, authenticated;
grant insert, update, delete on products to authenticated;
drop policy if exists prod_read on products; drop policy if exists prod_own on products;
create policy prod_read on products for select using (true);
create policy prod_own on products for all to authenticated using (exists(select 1 from gyms g where g.slug=gym and g.owner=auth.uid()))
  with check (exists(select 1 from gyms g where g.slug=gym and g.owner=auth.uid()));
create table if not exists memberships(client_id uuid primary key references t_app(id) on delete cascade, starts date, ends date not null, phone text default '', reminded int);
alter table memberships enable row level security;
revoke all on memberships from anon, authenticated;
grant select, insert, update on memberships to authenticated;
drop policy if exists mem_own on memberships; drop policy if exists mem_coach on memberships;
create policy mem_own on memberships for select to authenticated using (client_id=auth.uid());
create policy mem_coach on memberships for all to authenticated using (exists(select 1 from public.t_app a where a.id=client_id and a.coach_id=auth.uid()))
  with check (exists(select 1 from public.t_app a where a.id=client_id and a.coach_id=auth.uid()));
-- n8n calls this daily: returns each reminder once (7 days, 3 days, expiry day)
create or replace function t_due() returns table(email text, name text, ends date, days_left int, gym text, offer text, whatsapp text)
language sql security definer set search_path=public as $$
  with today as (select (now() at time zone 'Africa/Cairo')::date d),
  due as (select m.client_id, (m.ends-d) left_, case when m.ends-d<=0 then 0 when m.ends-d<=3 then 3 else 7 end stage from memberships m, today where m.ends-d between -1 and 7),
  hit as (update memberships m set reminded=due.stage from due where m.client_id=due.client_id and (m.reminded is null or m.reminded>due.stage) returning m.client_id, m.ends, due.left_)
  select u.email::text, a.name::text, h.ends, h.left_, coalesce(g.name,'your gym'), coalesce(g.offer,''), coalesce(g.whatsapp,'')
  from hit h join t_app a on a.id=h.client_id join auth.users u on u.id=h.client_id
  left join lateral (select * from gyms where owner=a.coach_id limit 1) g on true $$;
revoke execute on function t_due() from public, anon, authenticated;
grant execute on function t_due() to service_role;
notify pgrst, 'reload schema';
