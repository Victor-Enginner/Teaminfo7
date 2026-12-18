import { studio } from "@/content/studio";
import { adminRead } from "@/lib/admin";
import { admin } from "@/content/admin";
import { Feedback } from "../feedback";
import {
  grantAccess,
  revokeAccess,
  setMemberLevel,
  setMemberRole,
} from "../actions";

type Member = {
  id: string;
  email: string | null;
  username: string | null;
  nome: string | null;
  role: string;
  nivel: number;
  vitalicio: boolean;
  ativo: boolean;
  expira_em: Date | null;
  revogado: boolean | null;
  plano: string | null;
};

export default async function Members({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; erro?: string }>;
}) {
  const { ok, erro } = await searchParams;
  const { members, plans } = await adminRead(async (c) => ({
    members: (
      await c.query(
        `select u.email,u.username,p.id,p.nome,p.role,p.nivel,case when isfinite(a.expira_em) then a.expira_em end as expira_em,
          a.expira_em='infinity'::timestamptz as vitalicio,
          (a.deleted_at is null and not a.revogado and a.ativa_em<=now() and a.expira_em>now()) as ativo,a.revogado,pl.nome as plano
         from profiles p join auth.users u on u.id=p.id
         left join access a on a.user_id=p.id
         left join plans pl on pl.id=a.plan_id
         where p.deleted_at is null order by p.created_at desc`,
      )
    ).rows as Member[],
    plans: (
      await c.query("select id,nome from plans where deleted_at is null order by ordem")
    ).rows as { id: string; nome: string }[],
  }));
  return (
    <>
      <h1>Membros</h1>
      <Feedback ok={ok} erro={erro} />
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Membro</th>
              <th>Papel</th>
              <th>Nível</th>
              <th>Acesso</th>
              <th>Liberar acesso</th>
            </tr>
          </thead>
          <tbody>
            {members.map((m) => {
              const active = m.ativo;
              return (
                <tr key={m.id}>
                  <td>
                    <strong>{m.email ?? m.username ?? "—"}</strong>
                    <br />
                    <span className="admin-note">{m.nome}</span>
                  </td>
                  <td>
                    <form className="admin-inline" action={setMemberRole}>
                      <input type="hidden" name="user_id" value={m.id} />
                      <select name="role" defaultValue={m.role} aria-label="Papel">
                        <option value="member">Membro</option>
                        <option value="admin">Admin</option>
                      </select>
                      <button className="admin-mini">Salvar</button>
                    </form>
                  </td>
                  <td>
                    <form className="admin-inline" action={setMemberLevel}>
                      <input type="hidden" name="user_id" value={m.id} />
                      <select name="nivel" defaultValue={m.nivel} aria-label="Nível">
                        {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                          <option key={n} value={n}>
                            {n}
                          </option>
                        ))}
                      </select>
                      <button className="admin-mini">Salvar</button>
                    </form>
                  </td>
                  <td>
                    {active ? (
                      <>
                        <span className="admin-ok">{m.plano ?? "Ativo"}</span>
                        <br />
                        <span className="admin-note">
                          {m.vitalicio ? studio.lifetime : "até " + new Date(m.expira_em!).toLocaleString("pt-BR")}
                        </span>
                        <form action={revokeAccess}>
                          <input type="hidden" name="user_id" value={m.id} />
                          <button className="admin-mini admin-ghost">Revogar</button>
                        </form>
                      </>
                    ) : (
                      <span className="admin-note">Sem acesso ativo</span>
                    )}
                  </td>
                  <td>
                    <form className="admin-inline" action={grantAccess}>
                      <input type="hidden" name="user_id" value={m.id} />
                      <select name="plan_id" aria-label="Plano" required>
                        {plans.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.nome}
                          </option>
                        ))}
                      </select>
                      <button className="admin-mini">Liberar</button>
                    </form>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {!members.length && <p className="admin-note">{admin.empty}</p>}
    </>
  );
}
