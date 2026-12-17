begin;
insert into plans(slug,nome,duracao_horas,preco_centavos,ordem,ativo,destaque) values
('basico','Básico',720,10000,1,true,false),
('intermediario','Intermediário',720,30000,2,true,false),
('avancado','Avançado',720,50000,3,true,true)
on conflict(slug) do update set
 nome=excluded.nome,duracao_horas=excluded.duracao_horas,
 preco_centavos=excluded.preco_centavos,ordem=excluded.ordem,
 ativo=true,destaque=excluded.destaque,deleted_at=null;
update plans set ativo=false,deleted_at=now()
where slug in ('12h','24h','semanal','mensal') and deleted_at is null;
commit;
