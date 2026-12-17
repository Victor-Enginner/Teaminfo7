import { funnel as f } from "@/content/funnel";
import { auth } from "@/content/auth";
import { Button } from "@/components/ui/button";
import { transaction } from "@/lib/db";
import { clientIp, limited } from "@/lib/rate-limit";
import { validateEmailPolicy } from "@/lib/security/email-policy";
import { z } from "zod";
import { redirect } from "next/navigation";
import { cookies, headers } from "next/headers";
import Link from "next/link";
async function register(form: FormData) {
  "use server";
  const input = z
    .object({
      email: z.string().trim().max(254).email(),
      consent: z.literal("on"),
    })
    .safeParse(Object.fromEntries(form));
  if (!input.success) redirect("/captura?erro=dados");
  if (await limited("lead:ip:" + clientIp(await headers()), 5, 600_000))
    redirect("/captura?erro=limite");
  const policy = await validateEmailPolicy(input.data.email, { checkMx: true });
  if (!policy.ok) redirect("/captura?erro=dados");
  const ok = await transaction(null, (c) =>
    c.query(
      "insert into leads(email,consentimento) values($1,$2) on conflict(email) do nothing",
      [policy.email, f.consent],
    ),
  ).catch(() => null);
  if (!ok) redirect("/captura?erro=banco");
  (await cookies()).set("checklist", "ok", {
    sameSite: "lax",
    httpOnly: true,
    path: "/captura",
    maxAge: 3600,
  });
  redirect("/captura");
}
export default async function Capture({
  searchParams,
}: {
  searchParams: Promise<{ erro?: string }>;
}) {
  const { erro } = await searchParams;
  const done = (await cookies()).get("checklist")?.value === "ok";
  return (
    <section className="capture">
      <h1>{f.capture}</h1>
      {done ? (
        <>
          <ol className="mb-8 list-decimal list-inside">
            {f.checklist.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ol>
          <Button asChild>
            <Link href="/video">{f.watch}</Link>
          </Button>
        </>
      ) : (
        <>
          <p>{f.offer}</p>
          <form action={register}>
            <label>
              {auth.email}
              <input
                name="email"
                type="email"
                required
                autoComplete="email"
                maxLength={254}
              />
            </label>
            <label>
              <input required name="consent" type="checkbox" />
              {f.consent}
            </label>
            {erro && (
              <p role="alert">
                {erro === "dados"
                  ? f.invalid
                  : erro === "limite"
                    ? f.rate
                    : f.offline}
              </p>
            )}
            <Button>{f.submit}</Button>
          </form>
        </>
      )}
    </section>
  );
}
