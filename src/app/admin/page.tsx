import Link from "next/link";
import { adminRead } from "@/lib/admin";
import { admin } from "@/content/admin";

export default async function Dashboard() {
  const counts = await adminRead(async (c) => {
    const row = await c.query(
      `select
        (select count(*)::int from profiles where deleted_at is null) as membros,
        (select count(*)::int from access where not revogado and deleted_at is null and expira_em>now()) as ativos,
        (select count(*)::int from lessons where deleted_at is null) as aulas,
        (select count(*)::int from release_items where deleted_at is null) as materiais,
        (select count(*)::int from media where deleted_at is null) as arquivos,
        (select count(*)::int from orders where status='paid') as pagos`,
    );
    return row.rows[0] as Record<string, number>;
  });
  const cards: [string, number, string][] = [
    ["Membros", counts.membros, "/admin/membros"],
    ["Acessos ativos", counts.ativos, "/admin/membros"],
    ["Aulas", counts.aulas, "/admin/modulos"],
    ["Materiais", counts.materiais, "/admin/liberacoes"],
    ["Arquivos", counts.arquivos, "/admin/midia"],
    ["Pedidos pagos", counts.pagos, "/admin/pedidos"],
  ];
  return (
    <>
      <h1>{admin.title}</h1>
      <div className="admin-grid">
        {cards.map(([label, value, href]) => (
          <Link key={label} href={href} className="admin-card">
            <span>{label}</span>
            <strong>{value}</strong>
          </Link>
        ))}
      </div>
      <p className="admin-note">
        Escolha uma seção no topo para editar o conteúdo e os acessos.
      </p>
    </>
  );
}
