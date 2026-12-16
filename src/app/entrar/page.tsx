import { Form } from "@/components/auth/form";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; plano?: string }>;
}) {
  return (
    <Form
      plan={(await searchParams).plano}
      signup={false}
      status={(await searchParams).status}
    />
  );
}
