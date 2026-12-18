import Link from "next/link";
import { admin } from "@/content/admin";
import { logout, requireAdmin } from "@/lib/access";
import "./admin.css";

export const metadata = {
  title: admin.title,
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireAdmin();
  return (
    <div className="admin-shell">
      <header className="admin-head wrap">
        <Link href="/admin" className="admin-brand">
          SETE / {admin.title}
        </Link>
        <nav className="admin-nav" aria-label={admin.title}>
          {admin.nav.map(([label, href]) => (
            <Link key={href} href={href}>
              {label}
            </Link>
          ))}
        </nav>
        <div className="admin-user">
          <Link href="/app">{admin.access}</Link>
          <span>{user.email ?? user.username}</span>
          <form action={logout}>
            <button>{admin.leave}</button>
          </form>
        </div>
      </header>
      <main className="wrap admin-main">{children}</main>
    </div>
  );
}
