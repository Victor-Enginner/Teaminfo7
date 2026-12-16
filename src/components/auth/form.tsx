import { auth } from "@/content/auth";
import { SmokeLogin } from "@/components/ui/smoke-login";
import { authenticate, getAccess } from "@/lib/access";
import { redirect } from "next/navigation";
import { z } from "zod";

export function Form({
  signup = false,
  plan,
  status,
}: {
  signup?: boolean;
  plan?: string;
  status?: string;
}) {
  const slug =
    typeof plan === "string" && /^[a-z0-9-]{1,50}$/.test(plan) ? plan : "";
  const suffix = slug ? "?plano=" + slug : "";
  const path = (signup ? "/cadastro" : "/entrar") + suffix + (slug ? "&" : "?");
  async function send(form: FormData) {
    "use server";
    const parsed = z
      .object({
        email: z.string().trim().email(),
        password: z.string().min(8).max(256),
      })
      .safeParse(Object.fromEntries(form));
    if (!parsed.success) redirect(path + "status=error");
    const ok = await authenticate(
      signup,
      parsed.data.email.toLowerCase(),
      parsed.data.password,
    ).catch(() => null);
    if (ok === null) redirect(path + "status=offline");
    if (!ok) redirect(path + "status=error");
    if (slug === "teste") redirect("/experimentar");
    if (slug) redirect("/checkout/" + slug);
    redirect((await getAccess()) ? "/app" : "/planos?expirado=1");
  }
  return (
    <SmokeLogin
      signup={signup}
      action={send}
      trial={slug === "teste"}
      suffix={suffix}
    >
      {status && Object.hasOwn(auth.messages, status) && (
        <p role="status">
          {auth.messages[status as keyof typeof auth.messages]}
        </p>
      )}
    </SmokeLogin>
  );
}
