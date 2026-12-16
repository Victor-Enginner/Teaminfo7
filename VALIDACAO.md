# SETE

Use Node 24, npm e Chrome. A partir da raiz, use `npm ci` em uma instalação nova. Os testes iniciam processos temporários apenas na interface local. O banco de testes é descartado ao final. O vídeo já está em public/intro.mp4.

## 7.1 e 7.2
AGENTS.md, DECISIONS.md, .gitignore, package.json, package-lock.json, components.json, next.config.mjs, tsconfig.json, postcss.config.mjs, tailwind.config.ts, eslint.config.mjs, src/app/{globals.css,layout.tsx,page.tsx}, src/lib/utils.ts, src/components/ui/{background-grid,button}.tsx, src/content/{site,plans,modules,releases,tools,faq,legal}.ts, tests/home.mjs.

`npm run build && npm test && npm run lint`

## 7.3
database/auth.sql, database/migrations/0001_init.sql, database/seed.sql, tests/db.mjs. A versão atual do teste inclui database/payment.sql.

`node tests/db.mjs`

## 7.4
.env.example, scripts/neon.mjs, src/middleware.ts, src/lib/{access,db}.ts, src/content/auth.ts, src/components/auth/form.tsx, src/app/{app,admin,entrar,cadastro,planos}/page.tsx, tests/auth.mjs.

`npm run build && node tests/auth.mjs`

## 7.5
src/app/{layout.tsx,page.tsx,sales.css,globals.css,planos/page.tsx}, src/components/marketing/{plans,intro}.tsx, src/components/ui/background-grid.tsx, src/content/{site,modules,plans,faq}.ts, public/{grain.svg,mask.png,intro.mp4,kanji.woff2,kanji-license.txt}, scripts/video.mjs, tests/landing.mjs, preview-{360,768,1280}.jpg.

`npm run build && node tests/landing.mjs`

## 7.6 em validação
database/payment.sql, src/lib/pix.ts, src/content/pix.ts, src/app/api/checkout/route.ts, src/app/api/webhooks/abacatepay/route.ts, src/app/checkout/[planSlug]/page.tsx, src/app/checkout/sucesso/page.tsx, src/components/checkout/payment.tsx, tests/{auth,db,gateway}.mjs, scripts/neon.mjs, .env.example.

`npm run lint && npm run build && node tests/db.mjs && node tests/auth.mjs`

O teste intercepta as chamadas de pagamento no processo de teste. Use somente dados fictícios. A confirmação cria um convite interno em community_invites. Nenhuma mensagem externa é enviada.

## Ambiente de teste remoto
Use uma branch vazia do Neon. Preencha .env.local conforme .env.example com a URL com pool para o aplicativo e a URL direta para as migrações. Não publique o arquivo. Valide com `node --env-file=.env.local scripts/neon.mjs`. O comando desfaz a transação. Para inicializar um banco dedicado vazio, use `node --env-file=.env.local scripts/neon.mjs --apply`.

Use chaves de teste da AbacatePay e um endpoint HTTPS de teste em /api/webhooks/abacatepay, com segredo próprio e evento transparent.completed. Mantenha testes separados da produção. Confira [criação](https://docs.abacatepay.com/pages/transparents/create), [status](https://docs.abacatepay.com/pages/transparents/check) e [evento](https://docs.abacatepay.com/pages/webhooks/events/transparent). Antes de publicar, substitua exemplos, valores e avaliações. A marcação de popularidade é ilustrativa.

## Revisão visual da etapa 7.5
AGENTS.md, DIRECAO-VISUAL.md, tailwind.config.ts, src/app/{page.tsx,sales.css}, src/components/marketing/{journey,orbit,circuit}.tsx, src/content/journey.ts, public/escolha.png, tests/{landing,journey}.mjs e capturas hero, map e chip.

Com a página servida na porta 3077, execute `node tests/journey.mjs`. O teste abre o Chrome sem janela e fecha ao terminar.

## Prévia visual independente
A página /previa apresenta somente material ilustrativo e não consulta dados de alunos. A área /app continua protegida. O botão de arquivo permite conferir o VJ loop localmente durante a sessão. Ao recarregar, o navegador descarta a seleção. Para usar um vídeo permanente, configure MEMBER_BACKGROUND_URL com uma URL pública de vídeo autorizada e gere o build novamente. Não inclua credenciais na URL.

Arquivos: src/app/previa/page.tsx, src/app/previa/preview.css, src/components/members/preview.tsx, src/content/preview.ts, public/aulas.png, tests/members.mjs e .env.example.

Com o servidor local na porta 3077, execute `node tests/members.mjs` para testar desktop e celular.

## Funil e vídeo de apresentação
A entrada /clique destaca a máscara vermelha. /video reproduz o vídeo de vendas e direciona aos planos. A raiz preserva o personagem, as mãos e a escolha das pílulas. /captura entrega um checklist no navegador após consentimento. Não envia e-mail. O plano escolhido acompanha o login ou cadastro. O checkout confirmado leva a /checkout/sucesso e ao convite protegido em /app/comunidade.

O arquivo original permanece em O:/Videos/Rauls edit 12.mp4. A versão web está em public/apresentacao.mp4, H.264 e AAC, 1080 × 810. O arquivo intro.mp4 continua sendo a amostra da prévia de membros. Cadastre os convites reais em TELEGRAM_INVITE_URL e WHATSAPP_INVITE_URL no servidor. Não inclua chaves no código.

Arquivos alterados nas etapas públicas e de checkout:
- public/apresentacao.mp4, src/content/{funnel,site}.ts, src/app/(funil)/{layout.tsx,funil.css,clique/page.tsx,video/page.tsx,captura/page.tsx}, src/components/marketing/{intro,plans}.tsx e src/app/previa/preview.css.
- src/components/auth/form.tsx, src/lib/access.ts, src/app/{entrar,cadastro,checkout/[planSlug],checkout/sucesso,app/comunidade}/page.tsx, .env.example, database/leads.sql, scripts/neon.mjs.
- tests/{db,auth,landing,funnel}.mjs. A tabela leads exige a migração adicional database/leads.sql em instalações existentes.

Para testar a partir da raiz, use `npm run lint && npm run build && node tests/db.mjs && node tests/auth.mjs && node tests/landing.mjs`. Com o servidor ativo na porta 3077, use `node tests/funnel.mjs`. A simulação de Pix não envia cobranças ao gateway.

## Oferta e acesso de visitante
O link /experimentar pode ser compartilhado. Ele direciona ao login e à criação de conta. Somente o clique de ativação inicia as 24 horas. A tabela trials registra um passe por conta, independente de orders e access. O teste abre apenas /previa. As rotas pagas mantêm requireAccess. A prévia ilustrativa substitui a antiga rota pública. O limite é por conta, sem verificação de identidade ou envio de e-mail. Configure database/trials.sql no banco existente antes da publicação.

Arquivos de interface: src/app/{layout.tsx,offer.css,page.tsx,planos/page.tsx,previa/page.tsx,experimentar/page.tsx}, src/components/ui/{registry,theme-switch,thinking-orbs,smoke-login,glass-radio-group,iphone-16-pro,material-design-3-ripple}.tsx, src/components/marketing/{offer,plans,journey,orbit}.tsx, src/components/auth/form.tsx, src/components/members/timer.tsx, src/content/offer.ts e public/telefone.jpg.
Banco e testes: src/lib/trial.ts, database/trials.sql, scripts/{demo,neon}.mjs, tests/{auth,db,members,offer,funnel}.mjs, package.json, package-lock.json e next.config.mjs.

Execute `npm run lint && npm run build && node tests/db.mjs && node tests/auth.mjs`. Com o servidor na porta 3077, execute `node tests/offer.mjs`. Para testar com dados fictícios, rode `node scripts/demo.mjs` e abra http://localhost:3078. Execute `node tests/members.mjs` com a demonstração ativa. O banco local em memória não autentica conexões de outros processos locais. Nunca use dados reais. O processo descarta os dados ao encerrar.

A paleta fica no navegador. A trilha permanece independente. A cena de abertura mantém os dois lados. O componente de vidro substitui a grade de planos. O mockup usa uma captura real do projeto. O login preserva a autenticação própria e substitui o shader por uma máscara. A digital é uma ilustração sem coleta biométrica. O efeito de toque vem do Ripple fornecido. O indicador orbital aparece durante o envio. A estética Vitra e Liquid Glass orientou o passe. Pixel Keycap, Siri Wave, Warp Carousel, Dot Nav Dock e Radial Orbital Timeline ficaram de fora para evitar controles redundantes e animações simultâneas.

## Experiência NO SIGNAL
A abertura de 1,8 s usa o trecho inicial do vídeo fornecido, sem áudio. Os oito primeiros quadros ocupam 1,2 s. O vídeo aparece uma vez por sessão da aba, inclusive após recargas e trocas de rota. Aceita clique ou tecla para pular. O modo de movimento reduzido a desativa. O tema altera o reflexo e a iluminação sem inverter os lados das pílulas. A marca adapta a imagem fornecida pelo usuário. Confirme os direitos de uso comercial antes de publicar.

Em /#visita, toque no celular. A primeira armadilha abre /clique e a última leva a /video. Os endereços .invalid são ilustrações. O aviso oferece outra tentativa. Não há redirecionamentos externos, coleta de dados ou simulação de invasão real.

Arquivos: public/{pato.png,signal.mp4}, src/app/{layout.tsx,neon.css,offer.css}, src/content/game.ts, src/components/marketing/{offer,phone-game}.tsx, src/components/ui/signal.tsx, tests/game.mjs, scripts/demo.mjs, next.config.mjs, tsconfig.json, .gitignore. A pasta alternativa .next-entrada evita sobrescrever o build anterior enquanto a demonstração está em execução.

Teste local em PowerShell com `$env:SETE_DIST='.next-entrada'; npm run lint && npm run build`. Inicie a aplicação com `$env:DEMO_PORT="3077"; node scripts/demo.mjs` no mesmo terminal e execute `node tests/game.mjs` em outro.

## Campanha após a escolha

Preserva o hero. Cada pílula abre o bloco de apresentação com texto próprio. O arquivo de vídeo é o mesmo. Galeria e jogo usam o material existente. A trilha tem controles manuais. O seletor de períodos altera o preço e o link. As entregas pagas e o conteúdo das aulas precisam ser validados antes da publicação.

Arquivos alterados
- src/app/page.tsx, src/app/layout.tsx, src/app/campaign.css
- src/components/marketing/journey.tsx, showcase.tsx, offer.tsx, plans.tsx
- src/content/showcase.ts, offer.ts, faq.ts
- tests/campaign.mjs, tests/journey.mjs, tsconfig.json, .gitignore, VALIDACAO.md

Reprodução em PowerShell com as portas 3076 e 5468 livres

    $env:SETE_DIST='.next-campanha'
    npm.cmd run lint && npm.cmd run build
    $env:DEMO_PORT='3076'
    node scripts/demo.mjs

Em outro terminal

    $env:TEST_URL='http://127.0.0.1:3076'
    node tests/campaign.mjs
    node tests/game.mjs

A demonstração atual em 3076 compartilha a base PGlite em memória de 3077. Os testes verificam os destinos de login sem emitir cobranças.

## Componentes, movimento e preparação para publicação

Arquivos da interface
- src/components/ui/{button,liquid-glass-button,pixel-keycap,signal,smoke-login,theme-switch,vitra-cta,water-card}.tsx
- src/components/ui/{vitra,water}.css
- src/components/marketing/{intro,journey,offer,plans,showcase}.tsx
- src/app/{layout.tsx,(funil)/layout.tsx,experimentar/page.tsx,assets.css,campaign.css,neon.css,offer.css}

Infraestrutura e testes
- next.config.mjs, .env.example, .gitignore, tsconfig.json, package.json, package-lock.json
- src/app/api/webhooks/abacatepay/route.ts, scripts/short-link.mjs
- tests/assets.mjs, tests/security.mjs, COMPONENTES.md, PUBLICACAO.md, VALIDACAO.md

Os comandos reproduzíveis estão em PUBLICACAO.md. A galeria usa view-timeline com atraso por distância ao centro e uma mola do Motion para seleção. Sem suporte a view-timeline, as capas ficam visíveis. O modo de movimento reduzido desativa a entrada. Não há medição de FPS em celular físico.
