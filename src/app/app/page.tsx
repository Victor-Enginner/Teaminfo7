import { LockedHome } from "@/components/members/locked-home";
import { getAccess, requireAccess, session } from "@/lib/access";
import { transaction } from "@/lib/db";
import { MemberPreview } from "@/components/members/preview";
import { Studio } from "@/components/members/studio";
import { studio as s } from "@/content/studio";
import Link from "next/link";
import "../previa/preview.css";
export default async function Page() {
  const account = await session();
  if (!(await getAccess())) return <LockedHome name={account.username || account.nome} />;
  const { user, access } = await requireAccess();
  const { lessons, tools, files } = await transaction(user.id, async (c) => ({
    lessons: (
      await c.query<{ id: string; nivel: number }>(
        "select id,nivel from lessons order by nivel,ordem",
      )
    ).rows,
    tools: (await c.query<{ slug: string }>("select slug from tools")).rows,
    files: (
      await c.query<{ id: string; titulo: string }>(
        "select id,titulo from releases order by titulo",
      )
    ).rows,
  }));
  return (
    <MemberPreview
      background={process.env.MEMBER_BACKGROUND_URL}
      member={{
        level: user.nivel,
        plan: access.nome || s.access,
        until: access.expira_em?.toLocaleString("pt-BR", {
          timeZone: "America/Sao_Paulo",
        }) ?? null,
        lessons,
      }}
    >
      <Studio available={tools.map((t) => t.slug)} />
      <section className="vault">
        <h2>{s.materials}</h2>
        {files.map((f) => (
          <Link href={"/app/liberacoes/" + f.id} key={f.id}>
            {f.titulo}
          </Link>
        ))}
        <Link href="/app/comunidade">{s.group}</Link>
      </section>
    </MemberPreview>
  );
}
