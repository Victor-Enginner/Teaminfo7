import { requireAccess } from "@/lib/access";
import { transaction } from "@/lib/db";
import Link from "next/link";
import { notFound } from "next/navigation";
import { studio as t } from "@/content/studio";
import "@/components/members/studio.css";
import { z } from "zod";

const fields = z.object({
  url: z
    .string()
    .url()
    .refine((v) => v.startsWith("https://"))
    .nullable()
    .optional(),
  mediaId: z.uuid().nullable().optional(),
});

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { user } = await requireAccess();
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const items = await transaction(
    user.id,
    async (c) =>
      (
        await c.query<{
          id: string;
          titulo: string;
          valor: string | null;
          campos: unknown;
        }>(
          "select id,titulo,valor,campos from release_items where release_id=$1 order by length(titulo),titulo",
          [id],
        )
      ).rows,
  );
  if (!items.length) notFound();
  return (
    <main className="workbench">
      <Link href="/app">{t.back}</Link>
      <h1>{t.materials}</h1>
      {items.map((item) => {
        const extra = fields.safeParse(item.campos ?? {}).data;
        return (
          <details key={item.id}>
            <summary>{item.titulo}</summary>
            {item.valor && <p>{item.valor}</p>}
            {extra?.url && (
              <a href={extra.url} target="_blank" rel="noreferrer">
                {t.openLink}
              </a>
            )}
            {extra?.mediaId && (
              <a href={"/api/media/" + extra.mediaId} target="_blank" rel="noreferrer">
                {t.openFile}
              </a>
            )}
          </details>
        );
      })}
    </main>
  );
}
