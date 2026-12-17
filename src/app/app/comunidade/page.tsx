import { requireAccess } from "@/lib/access";
import { transaction } from "@/lib/db";
import { funnel as f } from "@/content/funnel";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { z } from "zod";
export default async function Community() {
  await requireAccess();
  const saved = await transaction(null, async (c) =>
    (
      await c.query<{ value: { telegram?: string | null; whatsapp?: string | null } }>(
        "select value from settings where key='groups' and deleted_at is null",
      )
    ).rows[0]?.value,
  ).catch(() => undefined);
  const links = [
    saved?.telegram || process.env.TELEGRAM_INVITE_URL,
    saved?.whatsapp || process.env.WHATSAPP_INVITE_URL,
  ].map((value, i) => {
    const result = z
      .url({
        protocol: /^https$/,
        hostname: i === 0 ? /^t\.me$/ : /^chat\.whatsapp\.com$/,
      })
      .safeParse(value);
    return result.success ? result.data : null;
  });
  return (
    <main className="min-h-screen grid place-content-center gap-5 p-6 text-center">
      <h1 className="text-5xl mb-5">{f.group}</h1>
      {links.map(
        (href, i) =>
          href && (
            <Button key={href} asChild>
              <a rel="noreferrer" href={href}>
                {f.groups[i]}
              </a>
            </Button>
          ),
      )}
      {!links.some(Boolean) && <p>{f.unavailable}</p>}
      <Link href="/app">{f.dashboard}</Link>
    </main>
  );
}
