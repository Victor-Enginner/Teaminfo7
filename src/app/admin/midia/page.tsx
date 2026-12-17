import Link from "next/link";
import { adminRead } from "@/lib/admin";
import { Feedback } from "../feedback";
import { deleteMedia, uploadMedia } from "../actions";

type Media = {
  id: string;
  nome: string;
  mime: string;
  tamanho: number;
  created_at: Date;
};

export default async function MediaPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; erro?: string }>;
}) {
  const { ok, erro } = await searchParams;
  const media = await adminRead(async (c) =>
    (
      await c.query(
        "select id,nome,mime,tamanho,created_at from media where deleted_at is null order by created_at desc",
      )
    ).rows as Media[],
  );
  return (
    <>
      <h1>Mídia</h1>
      <Feedback ok={ok} erro={erro} />
      <section className="admin-section">
        <h2>Enviar arquivo</h2>
        <p className="admin-note">
          Imagens (PNG, JPG, WebP, GIF), PDF, texto, ZIP e MP4 de até 4 MB.
        </p>
        <form className="admin-form" action={uploadMedia}>
          <label className="wide">Arquivo<input name="file" type="file" required /></label>
          <label>Nome (opcional)<input name="nome" maxLength={140} /></label>
          <button className="admin-btn">Enviar</button>
        </form>
      </section>
      <section className="admin-section">
        <h2>Arquivos enviados</h2>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Nome</th>
                <th>Tipo</th>
                <th>Tamanho</th>
                <th>Link</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {media.map((m) => (
                <tr key={m.id}>
                  <td>{m.nome}</td>
                  <td>{m.mime}</td>
                  <td>{(m.tamanho / 1024).toFixed(1)} KB</td>
                  <td>
                    <Link className="link" href={"/api/media/" + m.id} target="_blank">
                      Abrir
                    </Link>
                  </td>
                  <td>
                    <form action={deleteMedia}>
                      <input type="hidden" name="id" value={m.id} />
                      <button className="admin-mini admin-ghost">Excluir</button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!media.length && <p className="admin-note">Nenhum arquivo enviado.</p>}
      </section>
    </>
  );
}
