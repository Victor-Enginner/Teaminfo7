begin;

alter table auth.users
  add column if not exists email_verified_at timestamptz,
  add column if not exists email_canonical text;

create index if not exists users_email_canonical_idx
  on auth.users(email_canonical)
  where email_canonical is not null;

create table if not exists auth.email_verifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  email text not null,
  token_hash text unique not null,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);

alter table auth.email_verifications enable row level security;
revoke all on auth.email_verifications from public, anon, authenticated;
grant all on auth.email_verifications to service_role;
drop policy if exists backend on auth.email_verifications;
create policy backend on auth.email_verifications to service_role using(true) with check(true);
create index if not exists email_verifications_user_idx on auth.email_verifications(user_id);
create index if not exists email_verifications_expires_idx on auth.email_verifications(expires_at);

create table if not exists public.auth_challenges (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('signup', 'capture', 'resend')),
  salt text not null,
  answer_hash text not null,
  difficulty integer not null default 12 check (difficulty between 0 and 24),
  ip_hash text not null,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.auth_challenges enable row level security;
revoke all on public.auth_challenges from public, anon, authenticated;
grant all on public.auth_challenges to service_role;
drop policy if exists backend on public.auth_challenges;
create policy backend on public.auth_challenges to service_role using(true) with check(true);
create index if not exists auth_challenges_expires_idx on public.auth_challenges(expires_at);

alter table public.trials
  add column if not exists canonical_email text,
  add column if not exists ip_hash text;

create unique index if not exists trials_canonical_email_uidx
  on public.trials(canonical_email)
  where canonical_email is not null;

create index if not exists trials_ip_hash_created_idx
  on public.trials(ip_hash, created_at)
  where ip_hash is not null;

commit;
