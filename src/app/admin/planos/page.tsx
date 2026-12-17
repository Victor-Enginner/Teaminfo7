import { adminRead } from "@/lib/admin";
import { Feedback } from "../feedback";
import { deletePlan, savePlan } from "../actions";

type Plan = {
  id: string;
  slug: string;
  nome: string;
  duracao_horas: number;
  preco_centavos: number;
  ordem: number | null;
  ativo: boolean;
  destaque: boolean;
};

export default async function Plans({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; erro?: string }>;
}) {
  const { ok, erro } = await searchParams;
  const plans = await adminRead(async (c) =>
    (
      await c.query(
        "select id,slug,nome,duracao_horas,preco_centavos,ordem,ativo,destaque from plans where deleted_at is null order by ordem",
      )
    ).rows as Plan[],
  );
  return (
    <>
      <h1>Planos</h1>
      <Feedback ok={ok} erro={erro} />
      <section className="admin-section">
        <h2>Novo plano</h2>
        <form className="admin-form" action={savePlan}>
          <label>Slug<input name="slug" required pattern="[a-z0-9-]+" maxLength={50} placeholder="basico" /></label>
          <label>Nome<input name="nome" required maxLength={120} /></label>
          <label>Duração (horas)<input name="duracao_horas" type="number" min={1} max={8760} required defaultValue={720} /></label>
          <label>Preço (centavos)<input name="preco_centavos" type="number" min={1} required /></label>
          <label>Ordem<input name="ordem" type="number" min={0} defaultValue={0} /></label>
          <label className="check"><input type="checkbox" name="ativo" defaultChecked /> Ativo</label>
          <label className="check"><input type="checkbox" name="destaque" /> Destaque</label>
          <button className="admin-btn">Criar plano</button>
        </form>
      </section>
      <section className="admin-section">
        <h2>Planos cadastrados</h2>
        {plans.map((p) => (
          <form className="admin-form" action={savePlan} key={p.id}>
            <input type="hidden" name="id" value={p.id} />
            <label>Slug<input name="slug" required pattern="[a-z0-9-]+" maxLength={50} defaultValue={p.slug} /></label>
            <label>Nome<input name="nome" required maxLength={120} defaultValue={p.nome} /></label>
            <label>Duração (horas)<input name="duracao_horas" type="number" min={1} max={8760} required defaultValue={p.duracao_horas} /></label>
            <label>Preço (centavos)<input name="preco_centavos" type="number" min={1} required defaultValue={p.preco_centavos} /></label>
            <label>Ordem<input name="ordem" type="number" min={0} defaultValue={p.ordem ?? 0} /></label>
            <label className="check"><input type="checkbox" name="ativo" defaultChecked={p.ativo} /> Ativo</label>
            <label className="check"><input type="checkbox" name="destaque" defaultChecked={p.destaque} /> Destaque</label>
            <div className="admin-actions">
              <button className="admin-btn">Salvar</button>
              <button className="admin-mini admin-ghost" formAction={deletePlan}>Excluir</button>
            </div>
          </form>
        ))}
      </section>
    </>
  );
}
