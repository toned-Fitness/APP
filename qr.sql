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
