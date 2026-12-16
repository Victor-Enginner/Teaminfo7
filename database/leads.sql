begin;
create table leads(
 id uuid primary key default gen_random_uuid(),
 email text unique not null,
 consentimento text not null,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
alter table leads enable row level security;
revoke all on leads from public,anon,authenticated;
grant select,insert on leads to service_role;
create policy backend on leads to service_role using(true) with check(true);
commit;
