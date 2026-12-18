import { clearSession } from "@/lib/access";
import { authSubmission, redirect } from "../submission";

export async function POST(request: Request) {
  if (!authSubmission(request)) return new Response(null, { status: 403 });
  await clearSession();
  return redirect("/entrar");
}
