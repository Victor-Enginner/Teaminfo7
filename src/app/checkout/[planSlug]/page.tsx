import { session } from "@/lib/access";
import { transaction } from "@/lib/db";
import { Payment } from "@/components/checkout/payment";
import { pix as t } from "@/content/pix";
import Link from "next/link";
export default async function Checkout({
  params,
}: {
  params: Promise<{ planSlug: string }>;
}) {
  const { planSlug } = await params;
  const user = await session(planSlug);
  const plan = await transaction(
    user.id,
    async (c) =>
      (
        await c.query("select nome,preco_centavos from plans where slug=$1", [
          planSlug,
        ])
      ).rows[0],
  );
  return (
    <main className="max-w-md mx-auto my-20 p-6 bg-surface grid gap-5 text-center">
      <h1 className="text-4xl">{t.title}</h1>
      {plan ? (
        <>
          <p>
            {plan.nome} ·{" "}
            {(plan.preco_centavos / 100).toLocaleString("pt-BR", {
              style: "currency",
              currency: "BRL",
            })}
          </p>
          <Payment slug={planSlug} />
        </>
      ) : (
        t.inactive
      )}
      <Link href="/planos">{t.back}</Link>
    </main>
  );
}
