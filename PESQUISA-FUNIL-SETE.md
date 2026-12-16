# SETE | Pesquisa de funis e direção de venda

## O que quebra a sequência atual

Em src/components/marketing/journey.tsx, pick() chama go(0). A página pula o bloco Offer, que contém o celular e a visita gratuita, e pousa no diagrama. Quem rola manualmente recebe primeiro o convite para decidir amanhã. Quem responde ao hero passa direto por esse convite. A escolha fica em sete-trilha, mas Plans não a usa.

Em src/content/plans.ts, o passe pago de 24 horas custa R$ 19,90. A visita também dura 24 horas. O visitante precisa conseguir explicar a diferença em uma frase antes de ver os preços.

## Referências independentes

| Referência | Evidência pública | Decisão proposta |
| --- | --- | --- |
| [Resn para VanMoof, páginas 8 e 11](https://assets.awwwards.com/awards/gallery/2020/10/resn-vanmoof.pdf#page=8) | A apresentação em vídeo leva à exploração em 3D e o site pós-evento permite comprar. | Usar o mesmo celular na cena, no desafio e na demonstração. |
| [Apple AirPods Pro](https://www.apple.com/airpods-pro/) | Destaques, inspeção do produto e explicações por função. | Na rolagem, aproximar a mensagem e isolar um detalhe por vez. |
| [Codecademy](https://www.codecademy.com/explore/sorting-quiz) | A escolha serve para recomendar carreiras e cursos. | A pílula determina qual tarefa aparece e qual aula vem em seguida. |
| [Three.js Journey](https://threejs-journey.com/) | Objetivo profissional, professor, vídeo, preço e condições de acesso aparecem juntos na abertura. | Dar acesso direto à oferta e mostrar um projeto de aula com autoria. |
| [TryHackMe gratuito](https://tryhackme.com/free-rooms) e [preços](https://tryhackme.com/pricing) | Separa a experiência prática gratuita das funções pagas. | Explicitar o que abre no teste e o que continua bloqueado. |
| [Rocketseat Discover](https://app.rocketseat.com.br/jornada/discover/sala/seu-proximo-passo-na-programacao) | O curso gratuito encaminha à formação relacionada e oferece continuidade gratuita. | Conectar o fim da amostra ao próximo exercício específico. |
| [Shift Nudge](https://shiftnudge.com/ui) | Agrupa aulas por competência com duração por aula. | Abrir a grade detalhada sob demanda e usar durações verificadas. |
| [School of Rock, estudo da Unbounce](https://unbounce.com/customer-case-study/school-of-rock/) | Campanhas personalizadas por termo e local começaram com uma unidade piloto. | Testar uma campanha de Instagram que retome a cena do anúncio no destino. |

Leitura das páginas públicas e do material de lançamento. Não houve compra, auditoria de resultados privados ou validação das animações em todos os dispositivos. O caso da Unbounce trata de leads. Não demonstra aumento de vendas do SETE.

## Roteiro proposto para protótipo

1. **Escolha.** Preservar personagem, mãos, máscara e pílulas. Uma rolagem sem escolha oferece as duas entradas. Manter preços disponíveis no menu.
2. **Uma mensagem chega.** A luz da pílula escolhida acende a borda do telefone. A câmera se aproxima até a tela ocupar o centro. Texto curto, “Você ganhou um celular. Tem 60 segundos pra responder.” O prazo pertence à mensagem simulada. Não há contagem comercial.
3. **Verde.** “Você abriria esse link?” A pessoa escolhe abrir ou ignorar. Ao retornar do aviso, o endereço se separa do nome do remetente e a explicação destaca a diferença. Botão “Ver como conferir o endereço”.
4. **Vermelho.** “O que acontece entre o clique e a página?” O participante organiza três etapas de uma conexão simulada. O diagrama se desenha conforme as escolhas. Botão “Conferir minha sequência”. Esta atividade ainda precisa ser construída.
5. **A aula começa no resultado.** Mostrar um trecho real do professor resolvendo a cena escolhida. Sem aula correspondente, identificar como demonstração e evitar prometer esse conteúdo. Oferecer legenda e pular para a oferta. O jogo é opcional.
6. **Convite.** “Abra o painel por 24 horas.” Mostrar lado a lado os limites da visita e as entregas pagas. CTA principal “Ativar minha visita grátis”. Link secundário “Ver acesso completo”. Uma visita por conta, sem cartão. O relógio começa na ativação.
7. **Compra.** No primeiro quadro de preços, diferenciar visita de acesso completo. Mostrar os quatro totais por período, pagamento único e o período escolhido dentro do botão. Exemplo “Pagar R$ 47,90 por 30 dias via Pix”. Confirmar disponibilidade real antes de publicar. Responder dúvidas sobre validade, acesso e pagamento junto à decisão.

## Teste piloto

Para um anúncio que já mostra a mensagem, abrir no desafio correspondente. Para o link da bio, começar no personagem. Para quem volta após a visita, mostrar a diferença entre a prévia e o acesso pago. Evitar repetir a abertura na mesma aba. Oferecer versão sem movimento e controles de teclado.

Comparar a versão atual à sequência com demonstração antes da visita. Distribuir aleatoriamente dentro de cada origem e manter criativo, preço e público iguais. Medir compras confirmadas por visitante em sete dias. Separar por origem e dispositivo. Acompanhar escolha, demonstração concluída, ativação, checkout iniciado e Pix confirmado. Descontar repetições do mesmo pedido. Não declarar vitória só por mais cliques ou cadastros.
