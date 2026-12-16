begin;
insert into plans(slug,nome,duracao_horas,preco_centavos,ordem,destaque) values
('12h','12 horas',12,990,1,false),('24h','24 horas',24,1990,2,false),('semanal','7 dias',168,2990,3,false),('mensal','30 dias',720,4790,4,true);
insert into modules(slug,titulo,ordem) values ('inicio','Primeiros passos',1),('pratica','Prática guiada',2),('projeto','Projeto final',3);
insert into lessons(module_id,titulo,nivel,publicada,ordem)
select id,'Aula '||n,(ordem-1)*3+n,n<3,n from modules cross join generate_series(1,3) n;
insert into releases(titulo,publicada) select 'Coleção '||n,true from generate_series(1,3) n;
insert into release_items(release_id,titulo,categoria,tag,valor)
select id,'Exercício '||n,'Prática','Revisão','Atividade '||n from releases cross join generate_series(1,40) n;
insert into tools(slug,titulo) values ('texto','Gerador de texto'),('checksum','Verificador de arquivos'),('formato','Conversor de formato');
commit;
