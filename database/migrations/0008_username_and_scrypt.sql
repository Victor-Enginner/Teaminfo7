begin;

-- Login por usuário (sem exigir e-mail) e hashes scrypt com custo forte.
alter table auth.users
  add column if not exists username text;

alter table auth.users alter column email drop not null;

create unique index if not exists users_username_lower_uidx
  on auth.users (lower(username))
  where username is not null;

alter table auth.users drop constraint if exists users_username_format;
alter table auth.users
  add constraint users_username_format
  check (username is null or username ~ '^[a-z0-9_.-]{3,32}$');

-- Contas antigas recebem usuário derivado do e-mail quando o formato é válido e está livre.
update auth.users u
set username = lower(split_part(u.email, '@', 1))
where u.username is null
  and u.email is not null
  and lower(split_part(u.email, '@', 1)) ~ '^[a-z0-9_.-]{3,32}$'
  and not exists (
    select 1
    from auth.users x
    where x.username = lower(split_part(u.email, '@', 1))
  );

create or replace function public.new_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles(id, nome)
  values(
    new.id,
    coalesce(
      nullif(new.username, ''),
      nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
      'membro'
    )
  );
  return new;
end $$;

commit;
