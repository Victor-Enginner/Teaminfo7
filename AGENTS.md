# Plataforma educacional
## 2. Stack
Next 15 App Router, TS strict, Tailwind, shadcn/ui, PostgreSQL com RLS e sessões próprias, sem Supabase, Cloudflare Stream, AbacatePay PIX, Vercel. Sem ORM ou estado global.
## 3. Design
Fundo #0A0A0C, superfície #101014, borda #1F1F26, texto #EDEDED, secundário #7A7A85, destaque #FF2B2B e fundo ativo #3A0F0F. Oswald em títulos, JetBrains Mono no corpo. Grade pontilhada, scanlines, raio 2px, borda 1px, foco visível, AA, Lucide 18px. Máscara tecnológica, grafite e níveis 1 a 10.
## 4. Rotas
Públicas /, planos, faq, termos, privacidade, entrar, cadastro, checkout/[planSlug] e sucesso.
/app inclui modulos/[slug], aulas/[id], liberacoes/[id], ferramentas/[slug], lives, comunidade, suporte e conta.
/admin inclui membros, planos, modulos, liberacoes, ferramentas, lives, pedidos e audit.
## 5. Dados
Migration 0001_init.sql, UUID, timestamps, exclusão lógica quando aplicável. RLS em tudo. Conteúdo exige acesso ativo não revogado. Somente service_role escreve orders, access e audit_log. Seed de 4 planos, 3 módulos, 9 aulas, 3 liberações de 40 materiais e 3 ferramentas.
## 6. Código
Server Components por padrão. Justificar use client. Antes das consultas em /app e /admin chamar requireAccess ou requireAdmin de src/lib/access.ts. Textos genéricos em src/content. UI em src/components/ui e domínio em src/components/[dominio]. Validar APIs com Zod. Erros em português sem stack.
Ler este arquivo antes de cada etapa. Validar em ordem, listar arquivos e comandos. Só avançar com testes verdes.
Não usar Docker Desktop. Testes locais leves com PGlite.

Infraestrutura de produção no Neon.
Na página pública, usar o tema duplo verde neon para iniciantes e vermelho para avançados, tipografia sem serifa e diagramas com movimento reduzido opcional.
