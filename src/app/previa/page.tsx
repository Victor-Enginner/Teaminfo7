import { Studio } from "@/components/members/studio";
import { session, getAccess } from "@/lib/access";
import { Timer } from "@/components/members/timer";
import { getTrial } from "@/lib/trial";
import { redirect } from "next/navigation";
import { MemberPreview } from "@/components/members/preview";
import { preview } from "@/content/preview";
import "./preview.css";
export const metadata = {
  title: preview.title,
  robots: { index: false, follow: false },
};
export default async function Preview() {
  const user = await session("teste");
  const paid = await getAccess();
  if (paid) redirect("/app");
  if (!user.email_verified_at) {
    redirect("/verificar-email?plano=teste&status=verify_needed");
  }
  const trial = await getTrial(user.id);
  if (!trial?.seconds) redirect(trial ? "/planos?teste=fim" : "/experimentar");
  return (
    <>
      {trial && <Timer seconds={trial.seconds} />}
      <MemberPreview background={process.env.MEMBER_BACKGROUND_URL}>
        <Studio trial available={[]} />
      </MemberPreview>
    </>
  );
}
