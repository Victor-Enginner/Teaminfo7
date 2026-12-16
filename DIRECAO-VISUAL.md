# SETE · Direção visual e interação

A pergunta da abertura é sobre experiência com computadores. O visitante escolhe um ponto de partida. A escolha altera o roteiro, o mapa de módulos e a cor de destaque. Não concede acesso nem altera o preço. A aba lembra a última escolha.

## Estudo das referências

| Referência | O que observei | Decisão no SETE |
| --- | --- | --- |
| [Lintel](https://www.aura.build/templates/lintel-3d) | A descrição apresenta uma planta que ganha volume e uma visita por cômodos. | Uma cena fixa conduz três capítulos. A geometria se forma ao entrar na seção. |
| [K1](https://www.aura.build/templates/k1-chip) | A descrição explica a passagem do holograma à peça física, sua desmontagem e o áudio sintetizado. | Um processador em camadas recebe linhas de seis terminais. Som opcional, desligado ao abrir. |
| [Oscila](https://www.aura.build/templates/oscila-landing-page) | A ficha identifica uma derivação de ATLAS BRUT e restringe o modelo Pro. A animação não ficou acessível. | Usei a ideia de alternar imagem ampla e título curto. Não atribuo movimentos específicos ao modelo. |
| [VELOS](https://www.aura.build/templates/futuristic-space-74) | A ficha cita entrada com desfoque, contraste e grade filtrável. | Entrada gradual da figura, troca de foco entre capítulos e trilhas. |
| [Kodash](https://www.aura.build/templates/kodash-freelance-14) | A ficha e as capturas mostram uma linha luminosa entre estados e um painel de vidro escuro. | Linha de progresso com controles numerados. Os marcadores representam a leitura da página, não aulas concluídas. |
| [Catálogo Aura](https://www.aura.build/browse/components/free-templates?page=1&order=popular) | A galeria combina capas tipográficas e imagens com diferentes escalas. | Alternância entre cena fotográfica, rede, diagrama de recursos e painel. |
| [Black Rat](https://blackrat.site/?utm_source=forum&utm_medium=post) | Abertura com símbolo central, navegação por dúvidas e oferta, seguida pela ampliação da marca sobre linhas conectadas. | Personagem original, escolha visível, demonstração, planos e dúvidas. Sem reproduzir alegações financeiras ou números de alunos. |

As páginas dos modelos Aura foram consultadas pelo navegador. As prévias incorporadas não carregaram integralmente. As fichas e as capturas fornecidas orientaram as decisões.

## Competências e ferramentas

- Direção de arte e iluminação. Uma fonte verde à esquerda e vermelha à direita liga o reflexo na máscara à posição das cápsulas. A figura é uma imagem estática original. Os controles são independentes.
- Design de interação e conteúdo. Rotas de leitura reversíveis, português direto, títulos curtos e escolha identificada também por texto. Os assuntos das trilhas são sugestões editoriais para a página pública.
- Design system. Verde #45FF9C, vermelho #FF434F, fundo #040607. Variáveis de tema na página e tokens no Tailwind. Usar a cor ativa para indicar o que pode ser selecionado. Reservar texto claro para leitura.
- Geometria e movimento. Canvas 2D projeta uma esfera de pontos em 3D. SVG define conexões e órbitas. CSS 3D separa camadas do processador. A rolagem nativa alimenta as transições. Sem dependência adicional de WebGL.
- Áudio. Web Audio sintetiza uma camada ambiente opcional. O controle de som não altera o volume do computador.
- Next.js e React. A página permanece no servidor. Componentes de cliente controlam a escolha, a projeção, a demonstração dos recursos e o vídeo.
- Acessibilidade. Botões nativos, foco por teclado, nomes acessíveis, estado selecionado, navegação direta por etapa e movimento reduzido. Validar também com leitores de tela antes do lançamento.
- Desempenho. IntersectionObserver suspende o desenho fora de cena. O desenho tem limite de frequência. Medir em um aparelho de entrada antes de considerar mais efeitos.
- Validação. Playwright com Chrome cobre 360, 390, 768, 1280 e 1440 px, seleção por teclado, troca de perfil, terminal interativo e modo de movimento reduzido. Os testes não medem conversão.

## Reprodução

Com o servidor iniciado em 127.0.0.1 na porta 3077, execute `node tests/journey.mjs`. Para uma verificação independente da página inicial, execute `npm run build && npm test && node tests/landing.mjs`. O teste da página inicial usa servidores temporários separados.

A revisão mexe na página pública da etapa 7.5. Pagamentos, permissões e conteúdos protegidos não dependem da seleção de trilha.
