begin;
create table community_invites(
 id uuid primary key default gen_random_uuid(),
 order_id uuid unique not null references orders,
 user_id uuid not null references profiles,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
alter table community_invites enable row level security;
grant select on community_invites to authenticated;
grant all on community_invites to service_role;
create policy backend on community_invites to service_role using(true) with check(true);
create policy invited on community_invites for select to authenticated using(active_member() and user_id=auth.uid());

create function settle_pix(gid text, cents integer) returns boolean language plpgsql set search_path=public,pg_temp as $$
declare o orders%rowtype; duration interval;
begin
 select * into o from orders where gateway_id=gid and deleted_at is null for update;
 if not found or o.valor_centavos is distinct from cents then raise exception 'Cobrança inválida';end if;
 if o.status='paid' then return false;end if;
 if o.status<>'pending' then raise exception 'Pedido indisponível';end if;
 select make_interval(hours=>duracao_horas) into strict duration from plans where id=o.plan_id;
 update orders set status='paid',paid_at=now() where id=o.id;
 insert into access as a(user_id,plan_id,order_id,expira_em) values(o.user_id,o.plan_id,o.id,now()+duration)
 on conflict(user_id) do update set plan_id=o.plan_id,order_id=o.id,
 expira_em=case when not a.revogado and a.deleted_at is null and a.expira_em>now() then a.expira_em+duration else now()+duration end,
 ativa_em=now(),revogado=false,deleted_at=null;
 insert into audit_log(user_id,evento,dados) values(o.user_id,'pix.paid',jsonb_build_object('pedido',o.id));
 insert into community_invites(order_id,user_id) values(o.id,o.user_id);
 return true;
end $$;
revoke execute on function settle_pix(text,integer) from public;
grant execute on function settle_pix(text,integer) to service_role;
commit;
