begin;
create or replace function public.active_member() returns boolean language sql stable set search_path='' as $$
 select exists(select from public.profiles p where p.id=auth.uid() and p.role='admin' and p.deleted_at is null)
 or exists(select from public.access a join public.profiles p on p.id=a.user_id where a.user_id=auth.uid() and not revogado and ativa_em<=now() and expira_em>now() and a.deleted_at is null and p.deleted_at is null)
$$;
create table if not exists media (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  mime text not null,
  bytes bytea not null,
  tamanho int not null check(tamanho > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
alter table media enable row level security;
revoke all on media from public,anon,authenticated;
grant all on media to service_role;
drop policy if exists backend on media;
create policy backend on media to service_role using(true) with check(true);
drop trigger if exists touch on media;
create trigger touch before update on media for each row execute function touch_time();

create table if not exists settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
alter table settings enable row level security;
revoke all on settings from public,anon,authenticated;
grant all on settings to service_role;
drop policy if exists backend on settings;
create policy backend on settings to service_role using(true) with check(true);
drop trigger if exists touch on settings;
create trigger touch before update on settings for each row execute function touch_time();
commit;
