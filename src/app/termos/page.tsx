import { TermsPage } from "@/components/marketing/legal-doc";
import { legalPages } from "@/content/legal";

export const metadata = {
  title: legalPages.termos.title + " | SETE",
  description: legalPages.termos.description,
};

export default function Page() {
  return <TermsPage />;
}
