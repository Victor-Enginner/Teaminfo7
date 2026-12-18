import { adminRead } from "@/lib/admin";

type Entry = {
  id: string;
  evento: string;
  dados: unknown;
  created_at: Date;
  email: string | null;
  username: string | null;
};

export default async function Audit() {
  const entries = await adminRead(async (c) =>
    (
      await c.query(
        `select a.id,a.evento,a.dados,a.created_at,u.email,u.username
         from audit_log a left join auth.users u on u.id=a.user_id
         order by a.created_at desc limit 100`,
      )
    ).rows as Entry[],
  );
  return (
    <>
      <h1>Auditoria</h1>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Data</th>
              <th>Conta</th>
              <th>Evento</th>
              <th>Dados</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((e) => (
              <tr key={e.id}>
                <td>{new Date(e.created_at).toLocaleString("pt-BR")}</td>
                <td>{e.email ?? e.username ?? "—"}</td>
                <td>{e.evento}</td>
                <td><code>{JSON.stringify(e.dados)}</code></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!entries.length && <p className="admin-note">Nada registrado ainda.</p>}
    </>
  );
}
