begin;

-- Auditoria é append-only para o runtime. Mantenha exclusão/purge em uma
-- operação administrativa separada, com registro, em vez de service_role.
revoke update, delete on audit_log from service_role;
grant select, insert on audit_log to service_role;

commit;