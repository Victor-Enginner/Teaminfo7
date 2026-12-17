// Aulas só podem apontar para rotas que já exigem sessão/acesso no servidor.
// URL externa pública fica fora de propósito: o navegador baixaria o arquivo
// diretamente, sem passar pela autorização.
export function isProtectedLessonVideo(value: string | null | undefined) {
  if (!value) return false;
  return (
    value === "/api/app/intro" || /^\/api\/media\/[0-9a-f-]{36}$/i.test(value)
  );
}

export function protectedLessonVideo(value: string | null | undefined) {
  return isProtectedLessonVideo(value) ? value : null;
}