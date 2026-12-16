begin;
create table trials(
 id uuid primary key default gen_random_uuid(),
 user_id uuid unique not null references profiles,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 expires_at timestamptz not null default now()+interval '24 hours',
 revoked boolean not null default false
);
alter table trials enable row level security;
revoke all on trials from public,anon,authenticated;
grant select,insert on trials to service_role;
create policy backend on trials to service_role using(true) with check(true);
commit;
