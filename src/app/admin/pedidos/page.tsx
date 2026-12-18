import { adminRead } from "@/lib/admin";

type Order = {
  id: string;
  email: string | null;
  username: string | null;
  plano: string | null;
  valor_centavos: number;
  status: string;
  created_at: Date;
  paid_at: Date | null;
};

export default async function Orders() {
  const orders = await adminRead(async (c) =>
    (
      await c.query(
        `select o.id,u.email,u.username,pl.nome as plano,o.valor_centavos,o.status,o.created_at,o.paid_at
         from orders o join auth.users u on u.id=o.user_id
         left join plans pl on pl.id=o.plan_id
         order by o.created_at desc limit 100`,
      )
    ).rows as Order[],
  );
  return (
    <>
      <h1>Pedidos</h1>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Data</th>
              <th>Membro</th>
              <th>Plano</th>
              <th>Valor</th>
              <th>Status</th>
              <th>Pago em</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id}>
                <td>{new Date(o.created_at).toLocaleString("pt-BR")}</td>
                <td>{o.email ?? o.username ?? "—"}</td>
                <td>{o.plano ?? "—"}</td>
                <td>{(o.valor_centavos / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</td>
                <td>{o.status}</td>
                <td>{o.paid_at ? new Date(o.paid_at).toLocaleString("pt-BR") : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!orders.length && <p className="admin-note">Nenhum pedido ainda.</p>}
    </>
  );
}
