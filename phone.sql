-- Run after shop.sql: member phone numbers and second brand color.
alter table t_app add column if not exists phone text default '' check(length(phone)<=20);
grant update(phone) on t_app to authenticated;
alter table gyms add column if not exists color2 text default '' check(color2='' or color2 ~ '^#[0-9a-fA-F]{6}$');
-- members who signed up with a phone have no email, so they get no email reminder (the coach uses WhatsApp)
create or replace function t_due() returns table(email text, name text, ends date, days_left int, gym text, offer text, whatsapp text)
language sql security definer set search_path=public as $$
  with today as (select (now() at time zone 'Africa/Cairo')::date d),
  due as (select m.client_id, (m.ends-d) left_, case when m.ends-d<=0 then 0 when m.ends-d<=3 then 3 else 7 end stage from memberships m, today
    where m.ends-d between -1 and 7 and exists(select 1 from auth.users u where u.id=m.client_id and coalesce(u.email,'')<>'')),
  hit as (update memberships m set reminded=due.stage from due where m.client_id=due.client_id and (m.reminded is null or m.reminded>due.stage) returning m.client_id, m.ends, due.left_)
  select u.email::text, a.name::text, h.ends, h.left_, coalesce(g.name,'your gym'), coalesce(g.offer,''), coalesce(g.whatsapp,'')
  from hit h join t_app a on a.id=h.client_id join auth.users u on u.id=h.client_id
  left join lateral (select * from gyms where owner=a.coach_id limit 1) g on true $$;
revoke execute on function t_due() from public, anon, authenticated;
grant execute on function t_due() to service_role;
notify pgrst, 'reload schema';
