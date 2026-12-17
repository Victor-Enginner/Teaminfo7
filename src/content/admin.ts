export const admin = {
  title: "Administração",
  nav: [
    ["Painel", "/admin"],
    ["Membros", "/admin/membros"],
    ["Planos", "/admin/planos"],
    ["Módulos", "/admin/modulos"],
    ["Liberações", "/admin/liberacoes"],
    ["Mídia", "/admin/midia"],
    ["Ferramentas", "/admin/ferramentas"],
    ["Lives", "/admin/lives"],
    ["Grupos", "/admin/grupos"],
    ["Pedidos", "/admin/pedidos"],
    ["Auditoria", "/admin/audit"],
  ] as [string, string][],
  saved: "Alterações salvas.",
  invalid: "Confira os dados e tente novamente.",
  fileError: "Use um arquivo de até 4 MB (imagem, PDF, texto, ZIP ou MP4).",
  videoError:
    "Use /api/app/intro ou /api/media/<id>. URL externa pública não é protegida.",
  empty: "Nada por aqui ainda.",
  access: "Área de membros",
  leave: "Sair",
};
