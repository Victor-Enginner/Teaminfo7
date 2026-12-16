// Comparativo entre o teste gratuito de 24h e o passe completo.
// Preços, períodos e links de checkout vêm de plans.ts: nada é digitado à mão.
// Este arquivo só contém conteúdo; a montagem visual fica a cargo do integrador.
import { plans } from "./plans";

const brl = (cents: number) =>
  (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const [cheapest, , , longest] = plans;
const shortestPeriod = cheapest[1];

export const comparison = {
  label: "Teste gratuito ou acesso completo",
  title: "Veja o que cada escolha abre",
  lead: "O teste de 24 horas mostra a plataforma por dentro. O passe completo libera as aulas, os materiais e a comunidade pelo período que você escolher.",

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
    tag: "Passe completo",
    name: "Acesso completo",
    price: `A partir de ${brl(cheapest[2])}`,
    priceNote: "Pagamento único via Pix",
    duration: `De ${shortestPeriod} a ${longest[1]}, conforme o plano`,
    unlocks: [
      "Aulas disponíveis nos 3 módulos",
      "120 materiais e 3 ferramentas",
      "Acesso à área da comunidade",
    ],
    cta: { label: "Escolher meu acesso", href: "#planos" },
  },

  // Uma linha por critério: o que o teste gratuito faz e o que o passe completo faz.
  rows: [
    { criterion: "Painel por dentro", free: "Prévia", full: "Completo" },
    { criterion: "Vídeo de introdução", free: "Sim", full: "Sim" },
    { criterion: "Aulas dos módulos", free: "Bloqueadas", full: "Liberadas" },
    {
      criterion: "Materiais e ferramentas",
      free: "Bloqueados",
      full: "120 materiais e 3 ferramentas",
    },
    { criterion: "Comunidade", free: "Bloqueada", full: "Liberada" },
    {
      criterion: "Duração",
      free: "24 horas após ativar",
      full: `De ${shortestPeriod} a ${longest[1]}`,
    },
    { criterion: "Pagamento", free: "Nenhum", full: "Pagamento único via Pix" },
  ],

  // Cada período tem seu próprio CTA, apontando para o checkout do plano.
  periods: plans.map(([slug, label, cents]) => ({
    slug,
    label,
    cents,
    price: brl(cents),
    cta: { label: `Escolher ${label}`, href: `/checkout/${slug}` },
  })),
} as const;

export type Comparison = typeof comparison;
