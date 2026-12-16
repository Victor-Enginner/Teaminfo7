export const journey = {
  title: "Escolha seu caminho",
  lead: "Como você se vira com redes e computadores?",
  label: "Trilhas de aprendizado",
  change: "Trocar de trilha",
  start: "Explorar trilha",
  step: "Etapa",
  details: "Ver módulos",
  next: "Próxima etapa",
  previous: "Etapa anterior",
  map: "Mapa da trilha",
  catalog: "Dentro da plataforma",
  route: "Escolha",
  sound: "Som ambiente",
  skip: "Ir aos planos",
  routes: [
    {
      title: "Iniciante",
      caption: "Quero começar do zero",
      name: "Fundamentos",
      steps: [
        [
          "Seu dispositivo",
          "Entenda o papel do computador, do navegador e do roteador em uma conexão.",
        ],
        [
          "A primeira conexão",
          "Acompanhe o caminho de uma página, do endereço digitado à resposta do servidor.",
        ],
        [
          "Seu primeiro site",
          "Organize os arquivos de uma página e faça um teste no navegador.",
        ],
      ],
    },
    {
      title: "Avançado",
      caption: "Já domino o básico",
      name: "Redes e projetos",
      steps: [
        [
          "Arquitetura de rede",
          "Mapeie os serviços de um projeto e as conexões entre eles.",
        ],
        [
          "Do DNS ao HTTPS",
          "Leia a sequência de consultas e negociações que precede o carregamento de uma página.",
        ],
        [
          "Publicação e métricas",
          "Publique um projeto e compare os tempos de resposta no navegador.",
        ],
      ],
    },
  ],
};
