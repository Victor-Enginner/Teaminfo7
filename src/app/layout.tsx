import { site } from "@/content/site";
import { Signal } from "@/components/ui/signal";
import { ThemeSwitch } from "@/components/ui/theme-switch";
import { Registry } from "@/components/ui/registry";
import { Shield } from "@/components/security/shield";
import { Oswald, JetBrains_Mono } from "next/font/google";
import { BackgroundGrid } from "@/components/ui/background-grid";
import "./globals.css";
const display = Oswald({ subsets: ["latin"], variable: "--display" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--mono" });
export const metadata = {
  title: site.brand,
  description: site.description,
  icons: { icon: "/pato.png" },
  ...(process.env.SITE_URL
    ? {
        metadataBase: new URL(process.env.SITE_URL),
        openGraph: {
          title: site.brand,
          description: site.description,
          locale: "pt_BR",
          images: ["/escolha.png"],
        },
      }
    : { robots: { index: false, follow: false } }),
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className={display.variable + " " + mono.variable}>
        <BackgroundGrid />
        <ThemeSwitch />
        <Signal />
        <Shield />
        <Registry>{children}</Registry>
      </body>
    </html>
  );
}
import "./sales.css";
import "./offer.css";
import "./neon.css";

import "./campaign.css";
import "./living.css";
import "./ambient.css";

import "@/components/ui/vitra.css";
import "@/components/ui/water.css";
import "./assets.css";
import "./legal.css";
