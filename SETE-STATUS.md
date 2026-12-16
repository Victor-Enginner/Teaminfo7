# SETE | Estado real e próximo passo

Auditoria de 16/12/2026, somente leitura no código. Nada foi publicado, nenhum deploy, nenhum segredo lido.

## Atualização 16/12 (Freebuff)

- **Feito — item 1 da fila:** verso das capas deixou de mostrar textura espelhada. No WebGL (`shadeCard`) e no fallback 2D (`drawFallback`), carta com yaw além de 90° mostra uma placa escura com a marca SETE, mapeada sem espelho. Arquivo: `src/components/ui/warp-carousel.tsx` (`paintBack`, uniform `uBack`, textura extra no array).
- **Feito — parte do item 2:** `tests/warp.mjs`, `tests/journey.mjs` e `tests/funnel.mjs` agora respeitam `TEST_URL`. `scripts/demo.mjs` aceita `DEMO_DB_PORT` para rodar isolado.
- **Feito — item 0:** repositório git local criado (`main` com baseline, trabalho na branch `proxima-versao`).
- **Evidências:** `npm run lint` verde; build em `.next-sete-local` verde; `tests/warp.mjs` verde; `tests/assets.mjs` verde (WebGL ligado em 1280 e 360); capturas a 390 e 1280 em WebGL e em 2D confirmam o verso legível. Demo usada em `:3087` / PGlite `:5479`.
- **Pendente:** `tests/home.mjs` ainda usa o build `.next` padrão; itens 3 a 6 da fila; deploy e remote do GitHub.

## Comandos executados

- `npm run lint` -> verde, sem avisos.
- `SETE_DIST=.next-audit npm run build` -> verde. Home 14,7 kB / 195 kB first load. Middleware 34,2 kB.
- Demo isolada em `:3086` com PGlite em `:5478` (as portas 3076/5468 já estavam ocupadas; nenhum processo alheio foi encerrado).
- `tests/warp`, `campaign`, `landing`, `offer`, `game`, `assets` -> verdes. `assets` confirmou WebGL ligado em 1280 e 360.
- `tests/journey`, `tests/funnel` -> falham por ambiente: apontam fixo para `127.0.0.1:3077` e ignoram `TEST_URL`.
- `tests/home` -> falha porque sobe o build padrão `.next` (antigo) e espera a classe `bg-accent` no HTML.

## O que está de fato pronto

- Hero, personagem, máscara, pílulas e vídeo NO SIGNAL preservados.
- Warp Carousel (canvas 2D e WebGL), teclado, toque e seis temas passando no teste de 360.
- Trilha em três passos, oferta com visita de 24h, planos, FAQ, checkout e login montados.
- Build de produção íntegro; a base publicada não foi tocada.

## O que falta, com evidência desta auditoria

1. **Capas laterais espelhadas.** No render WebGL a 390 px, as capas vizinhas mostram "Conexão" e "Teclado" invertidos, e o "SETE / 01" também. Origem: `src/components/ui/warp-carousel.tsx`, `shadeCard` linha 421 (`uv` mapeado direto), com cartões além de 90° mostrando o verso. O fallback 2D repete o efeito em `warp-carousel.tsx` linhas 729-740 (`flip`, `dir`). Evidência: `auditoria-galeria-390.png`. Correção recomendada: verso vira placa escura com marca SETE em vez de textura espelhada, o que também dá profundidade; manter a opção de espelhar só onde não houver texto.
2. **Componentes enviados ainda não existem no projeto.** Não há Siri Wave, Dot Nav Dock, Radial Orbital Timeline nem Liquid Glass Wordmark Footer em `src/components`. Só `liquid-glass-button.tsx` (outro componente) e `orbit.tsx` de marketing.
3. **Sem versionamento.** `C:\Users\User\Pictures\SETE` não é repositório git. É o maior risco: cada sessão pode sobrescrever trabalho sem histórico nem diff.
4. **Sem registro de execução.** `SETE-STATUS.md` não existia; a fila não tem rastro entre sessões.
5. **Harness de teste frágil.** `journey`/`funnel` com porta fixa, `home` usando build antigo. Enquanto isso não for corrigido, "teste vermelho" não significa bug no site.
6. **Arte e imersão ainda no nível 4-5/10.** A seção abaixo do hero é uma sequência de blocos corretos, sem coreografia de scroll, sem transição entre ambientes e sem os componentes de acabamento.

## Fila recomendada

| Ordem | Entrega | Dono sugerido | Critério de pronto |
| --- | --- | --- | --- |
| 0 | `git init`, primeiro commit do estado atual, branch `proxima-versao` | líder + usuário | histórico local existe, nenhum push sem aprovação |
| 1 | Verso das capas sem texto espelhado (WebGL e fallback 2D) | Big Pickle + integrador | captura a 390 e 1280 legível, `tests/warp` verde |
| 2 | Harness: `TEST_URL` em todos os testes, build explícito no `home` | DeepSeek | fila inteira roda com um comando |
| 3 | Coreografia da seção pós-hero (motion/react, scroll nativo) | Muse spark | 60 fps em 360, reduced motion parado, sem captura de scroll |
| 4 | Siri Wave no vídeo, Dot Nav Dock, Radial Orbital Timeline, footer de vidro | Agente novo + Muse | um efeito GPU por vez, fallback estático |
| 5 | Comparativo gratuito x completo e checkout visual | líder | CTA por escolha, PIX e preço intactos |
| 6 | Mobile real e performance (vídeo 29 MB, texturas) | todo o time | orçamento de GPU e `preload=none` comprovados |

## Stack aberta sugerida

- `motion/react` (já instalado, MIT) para entrada e scroll; não adicionar GSAP: é gratuito, mas não é código aberto e traz peso jurídico sem necessidade.
- Lenis (MIT) se precisar de scroll suave; OGL ou three (MIT) se as partículas exigirem WebGL próprio.
- Nada de dependência paga, nada de serviço externo novo sem aprovação.

## Limites mantidos

Sem deploy, sem git reset, sem Docker, sem Neon de produção, sem `.env`, sem alteração de preço, PIX ou regras de acesso. Builds em `.next-*` isolados.

## Atualização 16/12 (DeepSeek) - item 2 da fila concluído

Harness fechado: a fila inteira roda com um comando e nenhum teste usa mais o build `.next` padrão nem porta fixa.

- **Feito - `tests/home.mjs`:** usa build explícito via `SETE_DIST` (padrão `.next-sete-local`), recusa `.next`, falha com mensagem clara se não houver `BUILD_ID`, escolhe porta livre e aceita `TEST_URL` (sem `TEST_URL` sobe o próprio servidor). Asserções atualizadas para o design atual: `backdrop-grid`, `hero`, `scene`, `vt-cta`; a antiga `bg-accent` não existe mais.
- **Feito - `tests/harness.mjs` + `tests/all.mjs`:** endereço único (`TEST_URL` ou local), porta livre, demo própria com PGlite isolada e fila de 13 testes em um comando (`node tests/all.mjs`, opcional `--only=`). Entrou no repositório durante a sessão; validado aqui.
- **Feito - `tests/journey.mjs`:** helper `tap()` centraliza o alvo antes do clique. Motivo real: o SVG decorativo da `.machine` (331 px, `aria-hidden`) cobria o botão "Iniciante" e roubava o clique.
- **Feito - `src/app/sales.css`:** `pointer-events: none` em `.machine canvas` e `.machine svg`. Correção de bug, não de teste: camada visual invisível bloqueava controles.
- **Comandos:** `npm.cmd run lint` verde; `$env:SETE_DIST='.next-sete-local'; npm.cmd run build` verde (home 14,7 kB / 195 kB, middleware 34,2 kB); `node tests/all.mjs` com demo em portas livres e PGlite isolada.
- **Evidência:** fila 13/13 verde em 620,7 s - home, warp, journey, campaign, landing, offer, funnel, game, assets, security, members, auth, db. Capturas regravadas (hero, map, chip, neon, game, passe, oferta) nos quatro pontos testados, todos gerados pela própria fila.
- **Commit:** local na branch `proxima-versao`. Sem push, sem deploy.
- **Pendente:** tecla de tema no celular ainda cobre o logo do cabeçalho (visual, não bloqueia clique de conteúdo abaixo, mas merece ajuste); restam itens 3 a 6 da fila (coreografia pós-hero, componentes, comparativo/checkout, performance do vídeo de 29 MB).
- **Próximo passo:** começar o item 3 com `motion/react` sobre o build `.next-sete-local` e manter `node tests/all.mjs` como portão antes de cada commit.
