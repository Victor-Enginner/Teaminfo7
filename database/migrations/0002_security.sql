begin;
create or replace function settle_pix(gid text, cents integer) returns boolean language plpgsql set search_path='' as $$
declare o public.orders%rowtype; duration interval;
begin
 select * into o from public.orders where gateway_id=gid and deleted_at is null for update;
 if not found or o.valor_centavos is distinct from cents then raise exception 'Cobrança inválida';end if;
 if o.status='paid' then return false;end if;
 if o.status<>'pending' then raise exception 'Pedido indisponível';end if;
 select make_interval(hours=>duracao_horas) into strict duration from public.plans where id=o.plan_id;
 update public.orders set status='paid',paid_at=now() where id=o.id;
 insert into public.access as a(user_id,plan_id,order_id,expira_em) values(o.user_id,o.plan_id,o.id,now()+duration)
 on conflict(user_id) do update set plan_id=o.plan_id,order_id=o.id,
 expira_em=case when not a.revogado and a.deleted_at is null and a.expira_em>now() then a.expira_em+duration else now()+duration end,
 ativa_em=now(),revogado=false,deleted_at=null;
 insert into public.audit_log(user_id,evento,dados) values(o.user_id,'pix.paid',jsonb_build_object('pedido',o.id));
 insert into public.community_invites(order_id,user_id) values(o.id,o.user_id);
 return true;
end $$;
revoke all on function public.settle_pix(text,integer) from public;
grant execute on function public.settle_pix(text,integer) to service_role;
revoke all on function public.new_profile() from public;
revoke all on function public.touch_time() from public;
revoke all on function public.active_member() from public;
grant execute on function public.active_member() to authenticated;
revoke all on function auth.uid() from public;
grant execute on function auth.uid() to authenticated, anon, service_role;
commit;
