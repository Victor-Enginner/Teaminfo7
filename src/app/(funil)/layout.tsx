import {GlassLens} from "@/components/ui/liquid-glass-button";
import Link from "next/link";
import { site } from "@/content/site";
import "./funil.css";
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <main className="sales funnel">
      <nav className="wrap flex items-center justify-between">
        <Link className="logo" href="/">
          <i />
          {site.brand}
        </Link>
        <Link className="sign glass-control" href="/entrar"><GlassLens/>
          {site.login}
        </Link>
      </nav>
      {children}
    </main>
  );
}
