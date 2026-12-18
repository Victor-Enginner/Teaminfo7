import { auth } from "@/content/auth";
import { SmokeLogin } from "@/components/ui/smoke-login";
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

  return (
    <SmokeLogin
      signup={signup}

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
