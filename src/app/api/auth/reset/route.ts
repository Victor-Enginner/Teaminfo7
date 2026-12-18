import { authSubmission, redirect } from "../submission";
import { clientIp, limited } from "@/lib/rate-limit";
import { resetPasswordWithToken } from "@/lib/access";
import { z } from "zod";
const TOKEN_RE = /^[a-f0-9]{64}$/;
export async function POST(request: Request) {
  const submission = authSubmission(request);
  if (!submission) return new Response(null, { status: 403 });

  const form = await request.formData().catch(() => null);
  if (!form) return new Response(null, { status: 400 });
  const parsed = z
    .object({
      token: z.string().trim(),
      password: z.string().min(8).max(256),
      confirm: z.string(),
    })
    .safeParse({
      token: form.get("token") ?? "",
      password: form.get("password") ?? "",
      confirm: form.get("confirm") ?? "",
    });
  const formToken =
    parsed.success && TOKEN_RE.test(parsed.data.token) ? parsed.data.token : "";
  if (!parsed.success || !formToken) {
    return redirect(
      formToken
        ? `/redefinir-senha?token=${formToken}&status=error`
        : "/redefinir-senha?status=reset_invalid",
    );
  }
  if (parsed.data.password !== parsed.data.confirm) {
    return redirect(
      `/redefinir-senha?token=${parsed.data.token}&status=reset_mismatch`,
    );
  }

  const hdrs = request.headers;
  if (await limited("reset:submit:ip:" + clientIp(hdrs), 10, 900_000)) {
    return redirect(`/redefinir-senha?token=${parsed.data.token}&status=limit`);
  }

  const ok = await resetPasswordWithToken(
    parsed.data.token,
    parsed.data.password,
  ).catch(() => false);
  if (!ok) return redirect("/redefinir-senha?status=reset_invalid");
  return redirect("/entrar?status=reset_done");
}
