import { adminRead } from "@/lib/admin";
import { Feedback } from "../feedback";
import {
  deleteRelease,
  deleteReleaseItem,
  saveRelease,
  saveReleaseItem,
} from "../actions";

type Release = {
  id: string;
  titulo: string;
  publicada: boolean;
  disponivel_em: Date | null;
};
type Item = {
  id: string;
  release_id: string;
  titulo: string;
  categoria: string | null;
  tag: string | null;
  valor: string | null;
  campos: { url?: string | null; mediaId?: string | null } | null;
};
type Media = { id: string; nome: string };

const whenValue = (d: Date | null) =>
  d ? new Date(new Date(d).getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16) : "";

export default async function Releases({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; erro?: string }>;
}) {
  const { ok, erro } = await searchParams;
  const { releases, items, media } = await adminRead(async (c) => ({
    releases: (
      await c.query(
        "select id,titulo,publicada,disponivel_em from releases where deleted_at is null order by titulo",
      )
    ).rows as Release[],
    items: (
      await c.query(
        "select id,release_id,titulo,categoria,tag,valor,campos from release_items where deleted_at is null order by titulo",
      )
    ).rows as Item[],
    media: (
      await c.query("select id,nome from media where deleted_at is null order by created_at desc")
    ).rows as Media[],
  }));
  return (
    <>
      <h1>Liberações</h1>
      <Feedback ok={ok} erro={erro} />
      <section className="admin-section">
        <h2>Coleções</h2>
        <form className="admin-form" action={saveRelease}>
          <label>Título<input name="titulo" required maxLength={140} /></label>
          <label>Disponível em<input name="disponivel_em" type="datetime-local" /></label>
          <label className="check"><input type="checkbox" name="publicada" defaultChecked /> Publicada</label>
          <button className="admin-btn">Criar coleção</button>
        </form>
        {releases.map((r) => (
          <form className="admin-form" action={saveRelease} key={r.id}>
            <input type="hidden" name="id" value={r.id} />
            <label>Título<input name="titulo" required maxLength={140} defaultValue={r.titulo} /></label>
            <label>Disponível em<input name="disponivel_em" type="datetime-local" defaultValue={whenValue(r.disponivel_em)} /></label>
            <label className="check"><input type="checkbox" name="publicada" defaultChecked={r.publicada} /> Publicada</label>
            <div className="admin-actions">
              <button className="admin-btn">Salvar</button>
              <button className="admin-mini admin-ghost" formAction={deleteRelease}>Excluir</button>
            </div>
          </form>
        ))}
      </section>
      <section className="admin-section">
        <h2>Materiais</h2>
        <form className="admin-form" action={saveReleaseItem}>
          <label>Coleção
            <select name="release_id" required defaultValue="">
              <option value="" disabled>Escolha</option>
              {releases.map((r) => (
                <option key={r.id} value={r.id}>{r.titulo}</option>
              ))}
            </select>
          </label>
          <label>Título<input name="titulo" required maxLength={160} /></label>
          <label>Categoria<input name="categoria" maxLength={80} /></label>
          <label>Tag<input name="tag" maxLength={80} /></label>
          <label>Valor / descrição<input name="valor" maxLength={2000} /></label>
          <label>Link (https://)<input name="url" type="url" maxLength={500} placeholder="https://..." /></label>
          <label>Arquivo
            <select name="media_id" defaultValue="">
              <option value="">Sem arquivo</option>
              {media.map((m) => (
                <option key={m.id} value={m.id}>{m.nome}</option>
              ))}
            </select>
          </label>
          <button className="admin-btn">Criar material</button>
        </form>
        {items.map((it) => (
          <details key={it.id}>
            <summary className="admin-inline">
              <strong>{it.titulo}</strong>{" "}
              <span className="admin-note">
                {it.categoria ?? "sem categoria"}
                {it.campos?.url ? " · link" : ""}
                {it.campos?.mediaId ? " · arquivo" : ""}
              </span>
            </summary>
            <form className="admin-form" action={saveReleaseItem}>
              <input type="hidden" name="id" value={it.id} />
              <label>Coleção
                <select name="release_id" required defaultValue={it.release_id}>
                  {releases.map((r) => (
                    <option key={r.id} value={r.id}>{r.titulo}</option>
                  ))}
                </select>
              </label>
              <label>Título<input name="titulo" required maxLength={160} defaultValue={it.titulo} /></label>
              <label>Categoria<input name="categoria" maxLength={80} defaultValue={it.categoria ?? ""} /></label>
              <label>Tag<input name="tag" maxLength={80} defaultValue={it.tag ?? ""} /></label>
              <label>Valor / descrição<input name="valor" maxLength={2000} defaultValue={it.valor ?? ""} /></label>
              <label>Link (https://)<input name="url" type="url" maxLength={500} defaultValue={it.campos?.url ?? ""} /></label>
              <label>Arquivo
                <select name="media_id" defaultValue={it.campos?.mediaId ?? ""}>
                  <option value="">Sem arquivo</option>
                  {media.map((m) => (
                    <option key={m.id} value={m.id}>{m.nome}</option>
                  ))}
                </select>
              </label>
              <div className="admin-actions">
                <button className="admin-btn">Salvar</button>
                <button className="admin-mini admin-ghost" formAction={deleteReleaseItem}>Excluir</button>
              </div>
            </form>
          </details>
        ))}
      </section>
    </>
  );
}
