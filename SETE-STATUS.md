# SETE | Estado real e próximo passo

Auditoria de 16/12/2026, somente leitura no código. Nada foi publicado, nenhum deploy, nenhum segredo lido.

## Atualização 16/12 (Freebuff)

- **Feito — item 1 da fila:** verso das capas deixou de mostrar textura espelhada. No WebGL (`shadeCard`) e no fallback 2D (`drawFallback`), carta com yaw além de 90° mostra uma placa escura com a marca SETE, mapeada sem espelho. Arquivo: `src/components/ui/warp-carousel.tsx` (`paintBack`, uniform `uBack`, textura extra no array).
- **Feito — parte do item 2:** `tests/warp.mjs`, `tests/journey.mjs` e `tests/funnel.mjs` agora respeitam `TEST_URL`. `scripts/demo.mjs` aceita `DEMO_DB_PORT` para rodar isolado.
- **Feito — item 0:** repositório git local criado (`main` com baseline, trabalho na branch `proxima-versao`).
- **Evidências:** `npm run lint` verde; build em `.next-sete-local` verde; `tests/warp.mjs` verde; `tests/assets.mjs` verde (WebGL ligado em 1280 e 360); capturas a 390 e 1280 em WebGL e em 2D confirmam o verso legível. Demo usada em `:3087` / PGlite `:5479`.
- **Pendente:** `tests/home.mjs` ainda usa o build `.next` padrão; itens 3 a 6 da fila; deploy e remote do GitHub.

## Verificação da etapa 1 (Big Pickle, 16/12)

- **Estado do código:** a correção recomendada já estava aplicada no commit `db4b140`. Não houve nova edição em `src/components/ui/warp-carousel.tsx`; configurei apenas a verificação. O build isolado adicionou um include ao `tsconfig.json`, que foi removido na sequência.
- **Caminho WebGL:** `shadeCard` troca para a camada da placa quando `cos(pose.z) < 0` e inverte `uv.x` nesse caso. Evidência estática (linhas do arquivo): `L462 bool back = c < 0.0;`, `L463 float layer = back ? uBack : pose.w;`, `L465 if (back) uv.x = 1.0 - uv.x;`.
- **Caminho 2D:** `drawFallback` troca a fonte para `backPlate` quando `cos(psi) < 0` e espelha o mapeamento da textura para manter a escrita normal. Evidência estática: `L747 const src = flip && backPlate ? backPlate : cv;`, `L778 // the back plate is mapped with u reversed (1 - u, same as the shader), so its text reads normally`.
- **Comandos:** `npm.cmd run lint` -> verde, sem avisos. `SETE_DIST=.next-warp-bigpickle npm.cmd run build` -> verde, 18 páginas, first load 195 kB, middleware 34,2 kB. Demo isolada com `SETE_DIST=.next-warp-bigpickle`, `DEMO_PORT=3095`, `DEMO_DB_PORT=5485` (sem tocar nas portas 3076/5468). `TEST_URL=http://127.0.0.1:3095 node tests/warp.mjs` -> `360px OK, canvas 2D, teclado, seis temas`.
- **Capturas 390 e 1280:** WebGL e 2D, com e sem `--disable-webgl`, via `verificar-warp-bigpickle.mjs`. Saída: `390px WebGL glAvailable=true twoD=false ... errors=0`, `390px 2D glAvailable=false twoD=true ... errors=0`, `1280px WebGL ... errors=0`, `1280px 2D ... errors=0`. Arquivos em `C:/Users/User/OpenBot/Agents/agent-164fe05d-a096-47ac-bc60-09f5a7ff332b/evidence/` (`warp-390-webgl.jpg`, `warp-390-2d.jpg`, `warp-1280-webgl.jpg`, `warp-1280-2d.jpg`) e capturas durante a rotação (`warp-mid-1280-*-180|260|360|520.jpg`).
- **Leitura óptica das capturas:** OCR de `warp-1280-2d.jpg` retornou `SETE SETE 01 SETE ACESSO Introdução`; o recorte da capa lateral direita retornou `SETE ACESSO`. Isso confirma que a placa de verso não está espelhada no fallback. Nas capturas WebGL a placa lateral aparece pequena e o OCR não a isolou; a verificação do caminho WebGL é a inspeção do shader acima mais a captura sem erro de execução.
- **Não tocado:** hero, personagem, mãos, máscara, pílulas, vídeo NO SIGNAL, preços, PIX, checkout. Sem deploy, sem push, sem segredo lido.
- **Ressalva:** o modelo não consegue abrir imagens, então a inspeção visual direta das capturas não foi possível; usei captura, modo de render, erros de página, OCR e leitura do código. Nenhum efeito colateral em produção.

## Etapa 4A — componentes novos (Big Pickle, 16/12)

- **Arquivos novos:** `src/components/ui/dot-nav-dock.tsx` e `src/components/ui/liquid-glass-wordmark.tsx`. Nenhum outro arquivo de código foi editado por esta tarefa; a integração em `showcase`, `offer`, `plans`, `journey` e `campaign.css` fica com o líder, pois há coreografia em curso nesses arquivos.
- **Dot Nav Dock:** versão própria. Navegação por pontos com `button` + `aria-label`, `aria-current="location"` no item ativo, `tabIndex` móvel (roving), setas/Home/End para percorrer, `Enter`/`Espaço` nativos, foco visível com `outline-neonRed` e `scroll spy` por `requestAnimationFrame`. Com `prefers-reduced-motion` ou `saveData`, o scroll usa `behavior: "instant"`; não há animação CSS no dock.
- **Liquid Glass Wordmark:** versão própria e aberta. Footer semântico com SETE em superfície de vidro estática (borda, gradiente e brilho interno). O `backdrop-filter` só é aplicado quando não há `prefers-reduced-motion`, não há `saveData` e o navegador declara suporte; mesmo assim é `blur(4px) saturate(1.15)`, sem blur pesado. Cores lidas de `var(--green)` / `var(--red)` com fallback para `#45ff9c` / `#ff434f`, fundo preto.
- **Licença/atribuição:** o material do `dot-nav-dock.tsx` recebido só traz `https://bydot.co/component/dot-nav-dock`, sem termos de licença, por isso não foi copiado. O `liquid-glass-wordmark-footer.tsx` recebido está atribuído a Troy Lorents / Automate Flows e embute fonte sob licença MAGENTA Ltd., além de exigir `three`, `gsap`, `@gsap/react`; nada disso foi reaproveitado. Diferenças registradas: sem WebGL/texto extrudado, sem GSAP/ScrollTrigger, sem fonte embutida, sem anéis giratórios e sem código dos componentes citados; apenas a ideia visual de wordmark em vidro, implementada do zero com React/Tailwind e os tokens do SETE.
- **Evidência:** `npm.cmd run lint` -> verde, sem avisos. `SETE_DIST=.next-4a-bigpickle npm.cmd run build` -> verde, 18 páginas, home 14,8 kB / 196 kB first load, middleware 34,2 kB. O include que o Next adicionou ao `tsconfig.json` (`.next-4a-bigpickle/types/**/*.ts`) foi removido na sequência; `git diff -- tsconfig.json` ficou vazio quanto ao conteúdo.
- **Validação:** não há teste de navegador específico porque os componentes ainda não foram integrados por decisão desta etapa; a verificação foi type-check/build + revisão do comportamento de teclado/ARIA no código. Nenhuma dependência proprietária foi adicionada ao `package.json`.
- **Não tocado:** preços, PIX, checkout, hero, personagem, mãos, máscaras, pílulas e vídeo NO SIGNAL. Sem deploy, push ou segredos.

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

## Etapa 5A + 6A (DeepSeek) - comparativo e auditoria de video

### 1. Comparativo gratuito x completo

- **Arquivo novo:** `src/content/comparison.ts` (somente conteudo; nenhum componente ou CSS tocado). Importa `plans` de `src/content/plans.ts` e deriva todos os valores: menor preco (R$ 9,90, 12 horas), maior periodo (30 dias), lista de periodos com preco formatado em pt-BR e CTA proprio por periodo (`/checkout/<slug>`).
- **Estrutura exportada:** `comparison.label/title/lead`, `comparison.free` (tag, nome, preco, condicoes, o que desbloqueia, o que fica bloqueado, CTA `/experimentar` e link alternativo para quem ja usou o teste), `comparison.full` (preco "A partir de R$ 9,90", condicoes, o que desbloqueia, CTA `#planos`), `comparison.rows` (7 criterios lado a lado) e `comparison.periods` (12 horas, 24 horas, 7 dias, 30 dias, cada um com `cta.label` "Escolher <periodo>" e `cta.href` do checkout).
- **Base factual:** `offer.ts` (termos do teste, features do passe pago, pagamento unico via Pix), `preview.ts` e `preview.tsx` (capas dos 6 temas, introducao em video, 3 primeiros temas abertos, 3 seguintes com cadeado) e `experimentar/page.tsx` (teste unico por conta). Nenhum depoimento, prazo de escassez ou promessa financeira foi inventado.
- **Verificacao:** `npm.cmd run lint` verde; `npx tsc --noEmit` sem erros. A montagem visual do comparativo fica com o lider, porque `offer/plans/showcase/journey/campaign.css` estao em edicao.

### 2. Auditoria do video `public/sete-720.mp4`

ffprobe 9.0.2, original intacto (29.090.536 bytes):

| Propriedade | Valor |
| --- | --- |
| Container | MP4 |
| Video | H.264 High, 1080x810 (4:3), 30 fps, yuv420p, bt709, ~2,00 Mbps |
| Audio | AAC-LC estéreo, 44,1 kHz, ~129,5 kbps |
| Duracao | 108,73 s video / 108,74 s audio (batem) |
| Taxa total | 2,14 Mbps |

- **Achado importante:** `public/sete-720.mp4` nao e referenciado em nenhum arquivo de `src`. Quem a pagina usa como VSL e `/apresentacao.mp4` (`src/content/funnel.ts`), com 31.685.439 bytes, mesmo conteudo provavel: 1080x810, 108,73 s, ~2,19 Mbps de video + ~130 kbps de audio. Compartilham o mesmo problema de peso.
- **Teste real de compressao (sem sobrescrever nada, arquivos em `C:/Users/User/AppData/Local/Temp/opencode/`):** escala 960x720 (mantem 4:3), libx264 preset medium, yuv420p, AAC 96 kbps estereo, faststart:
  - CRF 28: 14.072.501 bytes (~13,4 MiB), 48% menor que o original, mesma duracao (108,733 s), audio e proporcao preservados.
  - CRF 31: 10.827.559 bytes (~10,3 MiB), 63% menor, mesmos metadados conferidos por ffprobe.
- **Recomendacao:** gerar uma versao comprimida nova (ex.: `public/sete-720-v2.mp4` a partir de `sete-720.mp4` e `public/apresentacao-v2.mp4` a partir de `apresentacao.mp4`, ou unificar as duas em uma so fonte), CRF 28 a 960x720 ou CRF 31 se a inspecao visual em tela escura aceitar o degrau, audio AAC 96 kbps. Manter os originais no repositorio, trocar `funnel.src` so depois de conferir a imagem num aparelho real e rodar a fila (`tests/funnel.mjs` valida a duracao em 108,739 s). A reducao maxima segura e de ~63% por arquivo, ou seja, cerca de 18,6 MB a menos em `apresentacao.mp4`.
- **Ressalva:** compressao com perda de qualidade. Nao avaliei visualmente quadros das versoes CRF 28/31; a decisao entre as duas precisa de uma olhada em cenas escuras com neon, onde o CRF mais alto costuma borrar detalhe.

### 3. First load atual

- Build isolado `SETE_DIST=.next-perf-deepseek npm.cmd run build`: verde em 47 s (+7,8 s de recompilacao em cache).
- Home `/`: 14,8 kB de rota, **196 kB de First Load JS**, 103 kB compartilhados (chunks 255 com 46,6 kB e 4bd1b696 com 54,2 kB), middleware 34,2 kB.
- Os videos nao entram nesse numero porque usam `preload="none"` e so baixam ao tocar. O ganho de compressao aparece no primeiro play e em dados moveis, nao no First Load JS.
- Artefatos do build de medicao removidos; nenhum arquivo de coreografia, preco, PIX ou checkout alterado. Sem deploy e sem push.

## Etapa 6B (DeepSeek) - `public/apresentacao-v2.mp4` gerado, pagina ainda no original

Arquivo novo compactado; `funnel.src` e todo o codigo continuam apontando para o original.

- **Comando (ffmpeg 9.0.2, executado na raiz do projeto):**
  `ffmpeg -y -i public/apresentacao.mp4 -vf "scale=960:720:flags=lanczos" -c:v libx264 -preset medium -crf 28 -pix_fmt yuv420p -c:a aac -b:a 96k -ac 2 -movflags +faststart <tmp>/apresentacao-v2-encode.mp4`, depois copiado para `public/apresentacao-v2.mp4`.
- **Saida:** `public/apresentacao-v2.mp4`, 14.428.593 bytes (13,76 MiB), SHA-256 `8DA02AF4532012AF05CE92E1CB44615F17C455BD8FC3AC6E197E5D173A94106A`.

| Conferencia | Original `apresentacao.mp4` | Novo `apresentacao-v2.mp4` |
| --- | --- | --- |
| Tamanho | 31.685.439 bytes (30,22 MiB) | 14.428.593 bytes (13,76 MiB), -54,5% |
| Video | H.264 High, 1080x810, 30 fps, yuv420p | H.264 High, 960x720, 30 fps, yuv420p |
| Proporcao | 4:3 (1:1) | 4:3 (1:1) |
| Duracao | 108,739 s | 108,739 s (video 108,733 s), dentro de 108,73 s +/- 0,5 s |
| Audio | AAC-LC estereo 44,1 kHz, 129,6 kbps | AAC-LC estereo 44,1 kHz, 97,2 kbps, presente |
| Taxa total | 2,33 Mbps | 1,06 Mbps |

- **Integridade:** `ffmpeg -v error -i public/apresentacao-v2.mp4 -f null -` terminou com codigo 0 e sem mensagens; decodificacao completa sem erro.
- **Originais intactos:** SHA-256 de `apresentacao.mp4` continua `241F9F6D44D18ADD302088FA298EDE5D2079667112C1562A29C863E24559858A` e o de `sete-720.mp4` continua `D98E5B2A78923A3E696647C95F903A443391E98E44B89092640EAAB8C9B95DB9`. Nenhum foi sobrescrito.
- **Quadros para inspecao visual do lider:** tres instantes (8 s, 45 s, 85 s) extraidos do original e do v2, em `C:/Users/User/OpenBot/Agents/agent-f0b7aef2-cc79-4cf4-b1d1-895ada85464e/apresentacao-v2-frames/` (`original-<t>.jpg` e `v2-<t>.jpg`). No par de 85 s a diferenca e suave, com leve perda de definicao nos textos pequenos do fundo; a palavra de impacto "E EU ACESSO DIRETO" segue nitida. Falta a avaliacao do lider nos trechos com neon e tela escura.
- **Estado:** `funnel.src` continua `/apresentacao.mp4`. A troca para `/apresentacao-v2.mp4` so deve ocorrer depois do aval visual e de rodar `node tests/all.mjs` contra build novo.
- **Verificacao:** `npm.cmd run lint` verde. Nenhum codigo, preco, PIX ou checkout alterado; sem deploy e sem push.

## Etapa 4B - componentes novos restantes (Big Pickle, 16/12)

- **Arquivos novos:** `src/components/ui/siri-wave.tsx` e `src/components/ui/radial-orbital-timeline.tsx`. Nenhum arquivo de coreografia/integracao foi editado; `showcase`, `offer`, `plans`, `journey`, `campaign.css` e `page.tsx` continuam com o lider.
- **Siri Wave:** implementacao propria em canvas 2D. O componente so anima quando `playing` e verdadeiro e para em pausa, `prefers-reduced-motion`, `saveData`, aba oculta e `contextlost` do canvas; o fallback desenha uma linha estatica. Nao abre WebGL, entao nao cria segundo efeito GPU: o carrossel segue sendo o unico.
- **Radial Orbital Timeline:** implementacao propria com passos em anel, sem rotacao continua. Teclado com setas/Home/End, `tabIndex` movel, `aria-current="step"`, descricao por `aria-describedby` e aviso vivo fora da tela. O passo atual aparece tambem por numero ("01 de 03"), palavra "Atual" e texto no centro, nao so por cor.
- **Licenca/atribuicao:** o material de `siri-wave.tsx` afirma que os shaders sao portados "verbatim" de `siriWaveCore`/`siriFluidDotsCore`, sem termos de licenca; o de `radial-orbital-timeline.tsx` nao traz licenca e depende de `badge`/`card` que nao existem no projeto. Nada foi copiado. Diferencas registradas: sem GLSL, sem grupo de metaballs, sem shadcn, sem rotacao automatica e sem codigo dos componentes citados; apenas a ideia visual foi refeita com React/Tailwind, canvas 2D e os tokens `var(--green)`/`var(--red)` sobre preto.
- **Evidencia:** `npm.cmd run lint` -> verde, sem avisos. `SETE_DIST=.next-4b-bigpickle npm.cmd run build` -> verde em 33,0 s, 18 paginas, home 14,8 kB / 196 kB first load, middleware 34,2 kB. O include que o Next adicionou ao `tsconfig.json` (`.next-4b-bigpickle/types/**/*.ts`) foi removido; os includes de outros builds permaneceram intactos.
- **Validacao:** sem teste de navegador proprio porque a integracao fica com o lider; a checagem foi type-check/build e revisao do comportamento de teclado/ARIA e dos estados de parada no codigo. Nenhuma dependencia nova entrou no `package.json`.
- **Nao tocado:** precos, PIX, checkout, hero, personagem, maos, mascaras, pilulas e video NO SIGNAL. Sem deploy, push ou segredos.

## Item 3 da fila — coreografia pos-hero (Muse spark, 16/12)

Branch `proxima-versao`. Escopo cumprido sem tocar no primeiro hero, personagem, maos, mascara, pilulas, video NO SIGNAL nem no Warp Carousel (`src/components/ui/warp-carousel.tsx` intacto, fora do diff).

- **Feito — `src/components/marketing/reveal.tsx` (novo):** `Reveal` (motion/react, `whileInView` uma unica vez, `once: true`) e `ChoreoLine` (linha de luz entre secoes). Animam apenas `opacity`/`transform` (y/scaleX), 0,7–0,9 s, sem loop, sem captura nem sequestro de scroll e sem filtro/blur animado sobre texto ou video. Com `prefers-reduced-motion` (`useReducedMotion`) ou `saveData` (`navigator.connection.saveData`, com listener de mudanca) o componente renderiza sem animacao de entrada. Nenhum efeito GPU pesado novo: a unica linha de luz e um gradiente estatico desenhado uma vez; o Warp continua sendo o unico efeito pesado da Library e nao foi embrulhado em animacao.
- **Screening (VSL):** `script-copy`, `film` e `reel-actions` escalonados (0 / 0,12 / 0,22 s) em `showcase.tsx`; video segue com controles nativos, `playsInline`, `preload="none"`.
- **Library (catalogo):** cabecalho e sinopse revelados; `warp-stage`/Warp e `sleeves` nao foram alterados.
- **Offer (desafio/oferta):** coluna de texto revelada; o `motion.div` do telefone ja existente foi mantido como estava.
- **Plataforma (trilha):** em `journey.tsx`, o capitulo do passo vira `motion.div` com transicao curta a cada troca de passo/tema (respeita reduced motion) e `ChoreoLine` liga Screening → Library → Offer → plataforma → Plans.
- **Plans:** a secao `#planos` vira `<Reveal as="section">` em `plans.tsx` (vale tambem na pagina `/planos`). Textos, precos de `src/content/plans.ts`, PIX, login e rotas nao foram alterados.
- **CSS:** `.choreo-line` em `src/app/campaign.css` — gradiente estatico com mascara linear nas pontas (`mask-image`), sem animacao continua.
- **Teste — `tests/funnel.mjs`:** o seletor `video` generico passou a casar tambem o overlay NO SIGNAL (`/signal.mp4`, primeira entrada) e quebrava por strict mode nas duas larguras — corrida pre-existente com o overlay, nao causada pela coreografia (o teste nem passa pela home). Seletor corrigido para `video[src*="apresentacao"]` (4 usos + 2 `querySelector`); todas as assercoes mantidas (duracao 108,739 s etc.).
- **Comandos:** `npm.cmd run lint` verde; `$env:SETE_DIST='.next-sete-local'; npm.cmd run build` verde (home 14,8 kB / 196 kB first load, middleware 34,2 kB, 18 paginas); `node tests/all.mjs` -> **13/13 verde em 582,6 s** (home, warp, journey, campaign, landing, offer, funnel, game, assets, security, members, auth, db), contra o build `.next-sete-local` em portas livres com PGlite isolada. A primeira corrida completa deu 12/13 (`funnel`, strict mode acima); depois da correcao do seletor, `funnel` isolado verde e a fila completa verde.
- **Nao verificado:** inspecao visual lado a lado das capturas geradas pela fila e FPS medido em aparelho real (sem hardware/emulacao dedicada nesta sessao; a fila cobre 360–1440 px, teclado, reduced-motion implicito do harness quando aplicavel e WebGL/2D do Warp). O movimento e so transform/opacity uma vez, entao o custo e o de uma transicao curta por secao.
- **Concorrencia na pasta:** durante esta sessao surgiram arquivos de outras tarefas no mesmo working tree (etapas 4A/5A/6A/6B registradas acima, componentes nao integrados e `public/apresentacao-v2.mp4`). Este commit inclui somente os arquivos desta coreografia + este registro; os demais arquivos nao rastreados, as capturas `.jpg` regeneradas pela fila e o `tsconfig.json` (include de build) ficaram de fora, intactos no working tree.
- **Commit:** local na branch `proxima-versao`. Sem deploy, sem push, sem `git reset`, nenhum segredo ou `.env` lido.
- **Pendente da fila:** itens 4–6 (componentes do usuario, comparativo/checkout visual, performance/peso do video) e a pendencia visual ja registrada (tecla de tema no celular sobre o logo).

## Itens 4, 5 e 6 (integração feita pelo Freebuff, 16/12)

Os créditos dos agentes OpenCode acabaram com os arquivos criados mas sem integração. O Freebuff integrou o que já estava pronto e validou:

- **Dot Nav Dock:** ativo na página de vendas (`journey.tsx`) com as seções início, apresentação, módulos, teste grátis, plataforma, planos e dúvidas. Escondido abaixo de 900 px para não cobrir conteúdo no celular.
- **Liquid Glass Wordmark Footer:** substitui o rodapé antigo da home em `page.tsx`.
- **Radial Orbital Timeline:** substituiu o SVG decorativo da `.machine` na seção `#plataforma`, controlado pelo mesmo estado `step` da trilha e da rail (teclado e clique seguem). Os botões da rail continuam no DOM e nos testes.
- **Siri Wave:** aparece no `.film` enquanto o vídeo da VSL está tocando; para junto com o vídeo, reduced motion ou saveData. Ajustado para não cobrir os controles nativos.
- **Comparativo grátis x completo:** novo `src/components/marketing/comparison.tsx` com cards, tabela e links de checkout por período, usando `src/content/comparison.ts` e `plans.ts`. Fica antes de `#planos`.
- **Vídeo:** `funnel.src` agora aponta para `/apresentacao-v2.mp4` (14,4 MB). `tests/funnel.mjs` verde com a duração 108,739 s.
- **Tecla de tema no celular:** afastada do logo no cabeçalho (`left: calc(6vw + 104px)`, 58 px) e conferida a 360 e 390 px.
- **Evidência:** `npm run lint` verde; build em `.next-sete-local` verde; `node tests/all.mjs` 12/13 antes do ajuste final da tecla (só `assets` falhou pela geometria do cabeçalho, corrigida depois), com `assets`, `journey`, `funnel`, `campaign` e `home` rodados de novo verdes. Capturas conferidas a 390 e 1280 em comparativo, plataforma, rodapé, cabeçalho e VSL tocando.
- **Limites:** sem deploy de produção nesta etapa; sem preço, PIX ou regra de acesso alterados; sem segredos lidos.

## Revisão visual local
Correções de movimento reduzido, estado da VSL, mapa acessível, cores, navegação, comparativo e rodapé. Hero preservado. Sem deploy. A rota /app ainda contém apenas título após requireAccess, verificar entrega antes de vender.
Arquivos alterados nesta revisão
src/app/campaign.css
src/components/marketing/comparison.tsx
src/components/marketing/journey.tsx
src/components/marketing/reveal.tsx
src/components/marketing/showcase.tsx
src/components/ui/dot-nav-dock.tsx
src/components/ui/liquid-glass-wordmark.tsx
src/components/ui/radial-orbital-timeline.tsx
src/components/ui/siri-wave.tsx
src/content/comparison.ts
src/content/showcase.ts
tests/campaign.mjs
tests/journey.mjs
tsconfig.json

Comandos PowerShell de validação
```
npm.cmd run lint
$env:SETE_DIST='.next-revisao'
npm.cmd run build
$env:DEMO_PORT='3082'
$env:DEMO_DB_PORT='5482'
node scripts/demo.mjs
# Em outro terminal
$env:TEST_URL='http://127.0.0.1:3082'
node tests/campaign.mjs
```
Journey e campanha passaram no primeiro build em 3076 com node tests/all.mjs --only=journey,campaign. Campanha ampliada repetida no build final em 3082. Testes em Chrome emulado.
