import { studio as s } from "@/content/studio";
import { ArrowUpRight, LockKeyhole } from "lucide-react";
import Link from "next/link";
import "./studio.css";

export function Studio({
  available,
  trial = false,
}: {
  available?: string[];
  trial?: boolean;
}) {
  return (
    <section id="ferramentas" className="studio-set">
      <h2>{s.tools}</h2>
      <div className="studio-grid">
        {s.names.map((title, i) => {
          const slug = s.slugs[i],
            ready = available?.includes(slug);
          const body = (
            <>
              <span
                aria-hidden
                style={{ backgroundPosition: i * 50 + "% center" }}
              />
              <strong>{title}</strong>
              <p>{s.hints[i]}</p>
              <small>
                {ready
                  ? s.open
                  : trial
                    ? s.plan
                    : available
                      ? s.locked
                      : s.enter}
                {ready || !available ? (
                  <ArrowUpRight size={16} />
                ) : (
                  <LockKeyhole size={16} />
                )}
              </small>
            </>
          );
          return available && !ready && !trial ? (
            <article key={slug}>{body}</article>
          ) : (
            <Link
              key={slug}
              href={
                ready
                  ? "/app/ferramentas/" + slug
                  : trial
                    ? "/planos"
                    : "/experimentar"
              }
            >
              {body}
            </Link>
          );
        })}
      </div>
    </section>
  );
}
