begin;

-- Links de redefinição de senha (uso único, 30 minutos).
create table if not exists auth.password_resets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  token_hash text unique not null,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);

alter table auth.password_resets enable row level security;
revoke all on auth.password_resets from public, anon, authenticated;
grant all on auth.password_resets to service_role;
drop policy if exists backend on auth.password_resets;
create policy backend on auth.password_resets to service_role using(true) with check(true);
create index if not exists password_resets_user_idx on auth.password_resets(user_id);
create index if not exists password_resets_expires_idx on auth.password_resets(expires_at);

commit;
