import { adminRead } from "@/lib/admin";
import { Feedback } from "../feedback";
import { saveTool } from "../actions";

type Tool = { id: string; slug: string; titulo: string; ativo: boolean };

export default async function Tools({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; erro?: string }>;
}) {
  const { ok, erro } = await searchParams;
  const tools = await adminRead(async (c) =>
    (
      await c.query("select id,slug,titulo,ativo from tools where deleted_at is null order by slug")
    ).rows as Tool[],
  );
  return (
    <>
      <h1>Ferramentas</h1>
      <Feedback ok={ok} erro={erro} />
      <section className="admin-section">
        {tools.map((t) => (
          <form className="admin-form" action={saveTool} key={t.id}>
            <input type="hidden" name="id" value={t.id} />
            <label>Slug<input value={t.slug} disabled /></label>
            <label>Título<input name="titulo" required maxLength={120} defaultValue={t.titulo} /></label>
            <label className="check"><input type="checkbox" name="ativo" defaultChecked={t.ativo} /> Ativa</label>
            <button className="admin-btn">Salvar</button>
          </form>
        ))}
      </section>
    </>
  );
}
