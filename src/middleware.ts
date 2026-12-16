import { NextResponse, type NextRequest } from "next/server";

// A borda rejeita cookies ausentes ou malformados. Cada página consulta a sessão,
// a validade do acesso e a função no servidor antes de carregar conteúdo.
export function middleware(req: NextRequest) {
  const token = req.cookies.get("session")?.value;
  if (!token || !/^[a-f0-9]{64}$/.test(token)) {
    return NextResponse.redirect(new URL("/entrar", req.url));
  }
  return NextResponse.next();
}
export const config = {
  matcher: ["/app/:path*", "/admin/:path*"],
};
