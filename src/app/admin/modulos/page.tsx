import { adminRead } from "@/lib/admin";
import { Feedback } from "../feedback";
import { deleteLesson, deleteModule, saveLesson, saveModule } from "../actions";

type Module = { id: string; slug: string; titulo: string; ordem: number | null };
type Lesson = {
  id: string;
  module_id: string;
  titulo: string;
  nivel: number;
  ordem: number | null;
  publicada: boolean;
  stream_id: string | null;
  modulo: string;
};

export default async function Modules({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; erro?: string }>;
}) {
  const { ok, erro } = await searchParams;
  const { modules, lessons } = await adminRead(async (c) => ({
    modules: (
      await c.query(
        "select id,slug,titulo,ordem from modules where deleted_at is null order by ordem",
      )
    ).rows as Module[],
    lessons: (
      await c.query(
        `select l.id,l.module_id,l.titulo,l.nivel,l.ordem,l.publicada,l.stream_id,m.titulo as modulo
         from lessons l join modules m on m.id=l.module_id
         where l.deleted_at is null order by m.ordem,l.nivel,l.ordem`,
      )
    ).rows as Lesson[],
  }));
  return (
    <>
      <h1>Módulos e aulas</h1>
      <Feedback ok={ok} erro={erro} />
      <section className="admin-section">
        <h2>Módulos</h2>
        <form className="admin-form" action={saveModule}>
          <label>Slug<input name="slug" required pattern="[a-z0-9-]+" maxLength={50} /></label>
          <label>Título<input name="titulo" required maxLength={120} /></label>
          <label>Ordem<input name="ordem" type="number" min={0} defaultValue={0} /></label>
          <button className="admin-btn">Criar módulo</button>
        </form>
        {modules.map((m) => (
          <form className="admin-form" action={saveModule} key={m.id}>
            <input type="hidden" name="id" value={m.id} />
            <label>Slug<input name="slug" required pattern="[a-z0-9-]+" maxLength={50} defaultValue={m.slug} /></label>
            <label>Título<input name="titulo" required maxLength={120} defaultValue={m.titulo} /></label>
            <label>Ordem<input name="ordem" type="number" min={0} defaultValue={m.ordem ?? 0} /></label>
            <div className="admin-actions">
              <button className="admin-btn">Salvar</button>
              <button className="admin-mini admin-ghost" formAction={deleteModule}>Excluir</button>
            </div>
          </form>
        ))}
      </section>
      <section className="admin-section">
        <h2>Aulas</h2>
        <form className="admin-form" action={saveLesson}>
          <label>Módulo
            <select name="module_id" required defaultValue="">
              <option value="" disabled>Escolha</option>
              {modules.map((m) => (
                <option key={m.id} value={m.id}>{m.titulo}</option>
              ))}
            </select>
          </label>
          <label>Título<input name="titulo" required maxLength={160} /></label>
          <label>Nível<input name="nivel" type="number" min={1} max={10} defaultValue={1} /></label>
          <label>Ordem<input name="ordem" type="number" min={0} defaultValue={0} /></label>
          <label className="wide">URL do vídeo protegida<input name="stream_id" maxLength={500} placeholder="/api/app/intro ou /api/media/<id>" /></label>
          <label className="check"><input type="checkbox" name="publicada" defaultChecked /> Publicada</label>
          <button className="admin-btn">Criar aula</button>
        </form>
        {lessons.map((l) => (
          <details key={l.id}>
            <summary className="admin-inline">
              <strong>{l.modulo} · {l.titulo}</strong>{" "}
              <span className="admin-note">
                nível {l.nivel} · {l.publicada ? "publicada" : "rascunho"}
              </span>
            </summary>
            <form className="admin-form" action={saveLesson}>
              <input type="hidden" name="id" value={l.id} />
              <label>Módulo
                <select name="module_id" required defaultValue={l.module_id}>
                  {modules.map((m) => (
                    <option key={m.id} value={m.id}>{m.titulo}</option>
                  ))}
                </select>
              </label>
              <label>Título<input name="titulo" required maxLength={160} defaultValue={l.titulo} /></label>
              <label>Nível<input name="nivel" type="number" min={1} max={10} defaultValue={l.nivel} /></label>
              <label>Ordem<input name="ordem" type="number" min={0} defaultValue={l.ordem ?? 0} /></label>
              <label className="wide">URL do vídeo<input name="stream_id" maxLength={500} defaultValue={l.stream_id ?? ""} /></label>
              <label className="check"><input type="checkbox" name="publicada" defaultChecked={l.publicada} /> Publicada</label>
              <div className="admin-actions">
                <button className="admin-btn">Salvar</button>
                <button className="admin-mini admin-ghost" formAction={deleteLesson}>Excluir</button>
              </div>
            </form>
          </details>
        ))}
      </section>
    </>
  );
}
