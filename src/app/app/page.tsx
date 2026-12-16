import { requireAccess } from "@/lib/access";
import { auth } from "@/content/auth";
export default async function Page() {
  await requireAccess();
  return <h1>{auth.member}</h1>;
}
