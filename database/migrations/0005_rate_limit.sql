begin;

create table if not exists rate_limits (
  id text primary key,
  window_start timestamptz not null,
  count integer not null check (count > 0),
  expires_at timestamptz not null
);

alter table rate_limits enable row level security;
revoke all on rate_limits from public, anon, authenticated;
grant all on rate_limits to service_role;
drop policy if exists backend on rate_limits;
create policy backend on rate_limits to service_role using(true) with check(true);
create index if not exists rate_limits_expires_at_idx on rate_limits(expires_at);

create or replace function public.rate_limit_hit(
  p_key text,
  p_window_ms integer,
  p_max integer
) returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_start timestamptz;
  v_count integer;
begin
  if p_key is null or length(p_key) > 200 or p_window_ms < 1000
    or p_window_ms > 86400000 or p_max < 1 then
    raise exception 'Parâmetros de rate limit inválidos';
  end if;

  v_start := to_timestamp(
    (floor(extract(epoch from now()) / (p_window_ms / 1000.0)) * (p_window_ms / 1000.0))::double precision
  );

  if random() < 0.05 then
    delete from public.rate_limits where expires_at < now() - interval '1 hour';
  end if;

  insert into public.rate_limits as r (id, window_start, count, expires_at)
  values (p_key, v_start, 1, now() + (p_window_ms * interval '1 millisecond'))
  on conflict (id) do update
    set count = case when r.window_start = v_start then r.count + 1 else 1 end,
        window_start = v_start,
        expires_at = now() + (p_window_ms * interval '1 millisecond')
  returning count into v_count;

  return v_count > p_max;
end $$;

revoke all on function public.rate_limit_hit(text, integer, integer)
  from public, anon, authenticated;
grant execute on function public.rate_limit_hit(text, integer, integer)
  to service_role;

commit;