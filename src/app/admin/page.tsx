import { requireAdmin } from "@/lib/access";
import { auth } from "@/content/auth";
export default async function Page() {
  await requireAdmin();
  return <h1>{auth.admin}</h1>;
}
