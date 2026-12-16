import { auth } from "@/content/auth";
import { Plans } from "@/components/marketing/plans";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ expirado?: string; teste?: string }>;
}) {
  return (
    <main className="sales pt-12">
      {(await searchParams).expirado === "1" && (
        <p className="text-center">{auth.expired}</p>
      )}
      <Plans expired={(await searchParams).teste === "fim"} />
    </main>
  );
}
