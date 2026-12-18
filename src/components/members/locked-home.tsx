import Link from "next/link";
import { ArrowUpRight, LockKeyhole, LogOut, UserRound } from "lucide-react";
import { site } from "@/content/site";
import { studio } from "@/content/studio";
import styles from "./locked-home.module.css";

const t = studio.lockedHome;

export function LockedHome({ name }: { name: string | null }) {
  return (
    <main className={styles.home}>
      <header>
        <Link href="/">{site.brand}</Link>
        <form action="/api/auth/logout" method="post">
          <button type="submit">
            <LogOut size={17} />
            {t.logout}
          </button>
        </form>
      </header>
      <div className={styles.body}>
        <small>
          <UserRound size={16} />
          {t.title}
        </small>
        <h1>{name ? t.welcome + ", " + name : t.welcome}</h1>
        <div className={styles.grid}>
          <section>
            <h2>{t.status}</h2>
            <p>{t.description}</p>
            <Link href="/planos">
              {t.plans}
              <ArrowUpRight size={20} />
            </Link>
          </section>
          <section>
            <h2>{t.contents}</h2>
            <ul>
              {t.items.map((item) => (
                <li key={item}>
                  {item}
                  <LockKeyhole size={16} aria-label={t.locked} />
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </main>
  );
}
