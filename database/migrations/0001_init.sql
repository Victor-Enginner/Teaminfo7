begin;
create type order_status as enum ('pending','paid','expired','refunded');
create table profiles (
 id uuid primary key references auth.users on delete cascade,
  nome text,
  role text default 'member' check(role in ('member','admin')),
  nivel int default 1 check(nivel between 1 and 10),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 deleted_at timestamptz
);
create table plans (
 id uuid primary key default gen_random_uuid(),slug text unique not null,
 nome text not null,
 duracao_horas int not null check(duracao_horas>0),
 preco_centavos int not null check(preco_centavos>0),
 ativo boolean default true,
 ordem int,
 destaque boolean default false,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 deleted_at timestamptz
);
create table orders (
 id uuid primary key default gen_random_uuid(),user_id uuid not null references profiles,
 plan_id uuid not null references plans,
 valor_centavos int not null check(valor_centavos>0),
 status order_status not null default 'pending',
 gateway_id text unique,
 paid_at timestamptz,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 deleted_at timestamptz
);
create table access (
 id uuid primary key default gen_random_uuid(),user_id uuid unique not null references profiles,
 plan_id uuid not null references plans,
 order_id uuid references orders,
 ativa_em timestamptz not null default now(),
 expira_em timestamptz not null,
 revogado boolean not null default false,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 deleted_at timestamptz
);
create table modules (
 id uuid primary key default gen_random_uuid(),slug text unique not null,
 titulo text not null,
 ordem int,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 deleted_at timestamptz
);
create table lessons (
 id uuid primary key default gen_random_uuid(),module_id uuid not null references modules,
 titulo text not null,
 stream_id text,
 nivel int default 1 check(nivel between 1 and 10),
 publicada boolean default false,
 ordem int,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 deleted_at timestamptz
);
create table progress (
 id uuid primary key default gen_random_uuid(),user_id uuid not null references profiles,
 lesson_id uuid not null references lessons,
 percentual int check(percentual between 0 and 100),
 concluida boolean default false,
 unique(user_id,lesson_id),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 deleted_at timestamptz
);
create table releases (
 id uuid primary key default gen_random_uuid(),titulo text not null,
 disponivel_em timestamptz default now(),
 publicada boolean default false,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 deleted_at timestamptz
);
create table release_items (
 id uuid primary key default gen_random_uuid(),release_id uuid not null references releases,
 titulo text not null,
 categoria text,
 tag text,
 valor text,
 campos jsonb default '{}',
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 deleted_at timestamptz
);
create table tools (
 id uuid primary key default gen_random_uuid(),slug text unique not null,
 titulo text not null,
 ativo boolean default true,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 deleted_at timestamptz
);
create table live_sessions (
 id uuid primary key default gen_random_uuid(),titulo text not null,
 inicio timestamptz,
 url text,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 deleted_at timestamptz
);
create table support_tickets (
 id uuid primary key default gen_random_uuid(),user_id uuid not null references profiles,
 mensagem text not null,
 resposta text,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 deleted_at timestamptz
);
create table audit_log (
 id uuid primary key default gen_random_uuid(),user_id uuid references profiles,
 evento text not null,
 dados jsonb,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 deleted_at timestamptz
);
create function touch_time() returns trigger language plpgsql as $$
begin new.updated_at=now();return new;end $$;
do $$ declare t text;
begin
 foreach t in array array['profiles','plans','orders','access','modules','lessons','progress','releases','release_items','tools','live_sessions','support_tickets','audit_log'] loop
 execute format('alter table %I enable row level security',t);
 execute format('revoke all on %I from public,anon,authenticated',t);
 execute format('grant select on %I to anon,authenticated',t);
 execute format('grant all on %I to service_role',t);
 execute format('create policy backend on %I to service_role using(true) with check(true)',t);
 execute format('create trigger touch before update on %I for each row execute function touch_time()',t);
 end loop;
end $$;
create function public.new_profile() returns trigger language plpgsql security definer set search_path='' as $$
begin insert into public.profiles(id,nome) values(new.id,split_part(new.email,'@',1));return new;end $$;
create trigger profile_created after insert on auth.users for each row execute function public.new_profile();
create policy own on profiles for select to authenticated using(id=auth.uid() and deleted_at is null);
create policy visible on plans for select using(ativo and deleted_at is null);
create policy own on access for select to authenticated using(user_id=auth.uid() and deleted_at is null);
create policy own on orders for select to authenticated using(user_id=auth.uid() and deleted_at is null);
create function active_member() returns boolean language sql stable set search_path='' as $$
 select exists(select from public.access a join public.profiles p on p.id=a.user_id where a.user_id=auth.uid() and not revogado and ativa_em<=now() and expira_em>now() and a.deleted_at is null and p.deleted_at is null)
$$;
create policy member on modules for select to authenticated using(active_member() and deleted_at is null and true);
create policy member on lessons for select to authenticated using(active_member() and deleted_at is null and publicada and nivel<=(select nivel from profiles where id=auth.uid()) and exists(select from modules where id=module_id));
create policy member on progress for select to authenticated using(active_member() and deleted_at is null and user_id=auth.uid());
create policy member on releases for select to authenticated using(active_member() and deleted_at is null and publicada and disponivel_em<=now());
create policy member on release_items for select to authenticated using(active_member() and deleted_at is null and exists(select from releases where id=release_id));
create policy member on tools for select to authenticated using(active_member() and deleted_at is null and ativo);
create policy member on live_sessions for select to authenticated using(active_member() and deleted_at is null and true);
create policy member on support_tickets for select to authenticated using(active_member() and deleted_at is null and user_id=auth.uid());
grant insert(user_id,mensagem) on support_tickets to authenticated;
create policy submit on support_tickets for insert to authenticated with check(active_member() and user_id=auth.uid());
create index on release_items(release_id);
create index on lessons(module_id);
create index on orders(user_id);
commit;

