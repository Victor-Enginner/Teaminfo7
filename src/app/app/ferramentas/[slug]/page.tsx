import { requireAccess } from "@/lib/access";
import { transaction } from "@/lib/db";
import Link from "next/link";
import { notFound } from "next/navigation";
import { studio as t } from "@/content/studio";
import "@/components/members/studio.css";
import { Tool } from "@/components/members/tool";
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { user } = await requireAccess();
  const { slug } = await params;
  const i = t.slugs.indexOf(slug);
  if (
    i < 0 ||
    !(await transaction(
      user.id,
      async (c) =>
        (await c.query("select id from tools where slug=$1", [slug])).rowCount,
    ))
  )
    notFound();
  return (
    <main className="workbench">
      <Link href="/app#ferramentas">{t.back}</Link>
      <h1>{t.names[i]}</h1>
      <p>{t.hints[i]}</p>
      <Tool slug={slug} />
    </main>
  );
}
