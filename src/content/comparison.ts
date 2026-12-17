// Comparativo entre o teste gratuito de 24h e o plano completo.
// Preços, planos e links de checkout vêm de plans.ts: nada é digitado à mão.
// Este arquivo só contém conteúdo; a montagem visual fica a cargo do integrador.
import { plans } from "./plans";

const brl = (cents: number) =>
  (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const cheapest = plans[0];
const longest = plans[plans.length - 1];

export const comparison = {
  expand: "Comparar item por item e ver todos os preços",
  column: "Critério",
  periodLabel: "Escolher o plano",
  label: "Teste gratuito ou plano completo",
  title: "Veja o que cada escolha abre",
  lead: "O teste de 24 horas mostra a plataforma por dentro. O plano completo libera o uso pelo período escolhido.",

  free: {
    tag: "Grátis",
    name: "Teste de 24 horas",
    price: brl(0),
    priceNote: "Sem cartão. Sem cobrança automática.",
    duration: "24 horas a partir da ativação",
    limit: "Uma vez por conta",
    unlocks: [
      "Painel de prévia com as capas dos 6 temas",
      "Vídeo de introdução",
      "Os 3 primeiros temas abertos para leitura",
    ],
    locked: [
      "Os 3 temas seguintes ficam bloqueados",
      "Aulas dos módulos",
      "120 materiais e 3 ferramentas",
      "Área da comunidade",
    ],
    cta: { label: "Testar grátis por 24h", href: "/experimentar" },
    alternative: { label: "Já usei o teste, quero ver os preços", href: "#planos" },
  },

  full: {
    tag: "Plano completo",
    name: "Acesso completo",
    price: `A partir de ${brl(cheapest[2])}`,
    priceNote: "Pagamento único via Pix",
    duration: `30 dias, de ${cheapest[1]} a ${longest[1]}`,
    unlocks: [
      "10 a 60 buscas por dia conforme o plano",
      "Exportação CSV, TXT e exportações completas",
      "Filtro de país, modos FAST/DEEP e análise de ameaças",
    ],
    cta: { label: "Escolher meu plano", href: "#planos" },
  },

  // Uma linha por critério: o que o teste gratuito faz e o que o plano completo faz.
  rows: [
    { criterion: "Buscas por dia", free: "—", full: "10 a 60" },
    { criterion: "Resultados por busca", free: "Prévia", full: "Ilimitados" },
    { criterion: "Exportação", free: "Bloqueada", full: "CSV, TXT e completa" },
    { criterion: "Filtro de país", free: "Bloqueado", full: "200+ países" },
    { criterion: "Modos de busca", free: "Bloqueados", full: "FAST e DEEP" },
    { criterion: "Análise de ameaças", free: "Bloqueada", full: "Automática" },
    { criterion: "Duração", free: "24 horas após ativar", full: "30 dias" },
    { criterion: "Pagamento", free: "Nenhum", full: "Pagamento único via Pix" },
  ],

  // Cada plano tem seu próprio CTA, apontando para o checkout do plano.
  periods: plans.map(([slug, label, cents]) => ({
    slug,
    label,
    cents,
    price: brl(cents),
    cta: { label: `Escolher ${label}`, href: `/checkout/${slug}` },
  })),
} as const;

export type Comparison = typeof comparison;
