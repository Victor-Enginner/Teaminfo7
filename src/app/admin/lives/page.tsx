import { adminRead } from "@/lib/admin";
import { Feedback } from "../feedback";
import { deleteLive, saveLive } from "../actions";

type Live = { id: string; titulo: string; inicio: Date | null; url: string | null };

const whenValue = (d: Date | null) =>
  d ? new Date(new Date(d).getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16) : "";

export default async function Lives({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; erro?: string }>;
}) {
  const { ok, erro } = await searchParams;
  const lives = await adminRead(async (c) =>
    (
      await c.query(
        "select id,titulo,inicio,url from live_sessions where deleted_at is null order by inicio desc nulls last",
      )
    ).rows as Live[],
  );
  return (
    <>
      <h1>Lives</h1>
      <Feedback ok={ok} erro={erro} />
      <section className="admin-section">
        <h2>Nova live</h2>
        <form className="admin-form" action={saveLive}>
          <label>Título<input name="titulo" required maxLength={140} /></label>
          <label>Início<input name="inicio" type="datetime-local" /></label>
          <label>Link (https://)<input name="url" type="url" maxLength={500} /></label>
          <button className="admin-btn">Criar live</button>
        </form>
        {lives.map((l) => (
          <form className="admin-form" action={saveLive} key={l.id}>
            <input type="hidden" name="id" value={l.id} />
            <label>Título<input name="titulo" required maxLength={140} defaultValue={l.titulo} /></label>
            <label>Início<input name="inicio" type="datetime-local" defaultValue={whenValue(l.inicio)} /></label>
            <label>Link (https://)<input name="url" type="url" maxLength={500} defaultValue={l.url ?? ""} /></label>
            <div className="admin-actions">
              <button className="admin-btn">Salvar</button>
              <button className="admin-mini admin-ghost" formAction={deleteLive}>Excluir</button>
            </div>
          </form>
        ))}
      </section>
    </>
  );
}
