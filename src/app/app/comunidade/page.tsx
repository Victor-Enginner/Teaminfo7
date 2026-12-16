import { requireAccess } from "@/lib/access";
import { funnel as f } from "@/content/funnel";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { z } from "zod";
export default async function Community() {
  await requireAccess();
  const links = [
    process.env.TELEGRAM_INVITE_URL,
    process.env.WHATSAPP_INVITE_URL,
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
