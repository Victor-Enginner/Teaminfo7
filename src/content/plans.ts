export const plans = [
  ["basico", "Básico", 10000],
  ["intermediario", "Intermediário", 30000],
  ["avancado", "Avançado", 50000],
] as const;

const shared = [
  "Resultados ilimitados por busca",
  "Filtro de país (200+ países)",
  "Modos FAST e DEEP",
  "Análise automática de ameaças (risco, domínios e senhas)",
];

export const planFeatures: Record<(typeof plans)[number][0], string[]> = {
  basico: [
    "10 buscas por dia · resultados ilimitados",
    "10 buscas por dia",
    "Busca por domínio, login, senha e e-mail",
    "Exportação em CSV",
    ...shared,
  ],
  intermediario: [
    "25 buscas por dia · resultados ilimitados",
    "25 buscas por dia",
    "Todos os tipos de busca",
    "Exportação em CSV e TXT",
    "Fila prioritária",
    ...shared,
  ],
  avancado: [
    "60 buscas por dia · resultados ilimitados",
    "60 buscas por dia",
    "Todos os tipos de busca",
    "Exportações completas",
    "Fila prioritária",
    "Suporte direto",
    ...shared,
  ],
};
