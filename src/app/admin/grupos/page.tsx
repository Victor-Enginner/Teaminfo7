import { adminRead } from "@/lib/admin";
import { Feedback } from "../feedback";
import { saveGroups } from "../actions";

type Groups = { telegram?: string | null; whatsapp?: string | null };

export default async function GroupsPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; erro?: string }>;
}) {
  const { ok, erro } = await searchParams;
  const groups = await adminRead(async (c) => {
    const row = await c.query<{ value: Groups }>(
      "select value from settings where key='groups' and deleted_at is null",
    );
    return row.rows[0]?.value ?? {};
  });
  return (
    <>
      <h1>Grupos</h1>
      <Feedback ok={ok} erro={erro} />
      <p className="admin-note">
        Links dos grupos exibidos na área de membros. Use endereços t.me e
        chat.whatsapp.com.
      </p>
      <form className="admin-form" action={saveGroups}>
        <label>Telegram<input name="telegram" type="url" maxLength={300} placeholder="https://t.me/..." defaultValue={groups.telegram ?? ""} /></label>
        <label>WhatsApp<input name="whatsapp" type="url" maxLength={300} placeholder="https://chat.whatsapp.com/..." defaultValue={groups.whatsapp ?? ""} /></label>
        <button className="admin-btn">Salvar grupos</button>
      </form>
    </>
  );
}
