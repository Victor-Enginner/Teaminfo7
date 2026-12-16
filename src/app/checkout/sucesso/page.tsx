import { requireAccess } from "@/lib/access";
import { pix } from "@/content/pix";
import { funnel as f } from "@/content/funnel";
import { Button } from "@/components/ui/button";
import Link from "next/link";
export default async function Success() {
  await requireAccess();
  return (
    <main className="min-h-screen grid place-content-center gap-6 p-6 text-center">
      <p>{pix.success}</p>
      <h1 className="text-5xl">{f.thanks}</h1>
      <Button asChild>
        <Link href="/app">{f.dashboard}</Link>
      </Button>
      <Link href="/app/comunidade">{pix.join}</Link>
    </main>
  );
}
