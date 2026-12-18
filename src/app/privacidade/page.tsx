import { PrivacyPage } from "@/components/marketing/legal-doc";
import { legalPages } from "@/content/legal";

export const metadata = {
  title: legalPages.privacidade.title + " | SETE",
  description: legalPages.privacidade.description,
};

export default function Page() {
  return <PrivacyPage />;
}
