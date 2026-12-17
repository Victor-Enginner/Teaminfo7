// Rodapé da página de vendas: trilhas em destaque (moedas 3D) e links legais.
const svg = (paths: string) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;

export const footer = {
  title: "Escolha o que quer dominar.",
  hint: "Arraste as moedas ou use as setas.",
  topics: [
    {
      id: "ethical-hacking",
      label: "Ethical Hacking",
      color: "#17d97a",
      href: "#planos",
      icon: svg(
        '<path d="M4 17l6-5-6-5"/><path d="M12 19h8"/>',
      ),
    },
    {
      id: "cyber-security",
      label: "Cyber Security",
      color: "#ff434f",
      href: "#planos",
      icon: svg(
        '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>',
      ),
    },
    {
      id: "coding",
      label: "Coding",
      color: "#ffb15c",
      href: "#planos",
      icon: svg(
        '<path d="M16 18l6-6-6-6"/><path d="M8 6l-6 6 6 6"/>',
      ),
    },
    {
      id: "ai",
      label: "AI",
      color: "#38d6ff",
      href: "#planos",
      icon: svg(
        '<rect x="7" y="7" width="10" height="10" rx="1"/><path d="M10 10h4v4h-4z"/><path d="M9 3v4M15 3v4M9 17v4M15 17v4M3 9h4M3 15h4M17 9h4M17 15h4"/>',
      ),
    },
  ],
};
