import { funnel as f } from "@/content/funnel";
import { site } from "@/content/site";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
export default function Video() {
  return (
    <section className="film">
      <small>
        {site.badge} · {site.time}
      </small>
      <h1>{f.vsl}</h1>
      <p>{f.lead}</p>
      <video
        controls
        controlsList="nodownload"
        disablePictureInPicture
        playsInline
        preload="none"
        poster={f.poster}
        src={f.src}
        aria-label={site.video}
      />
      <Button asChild className="px-9">
        <Link href="/planos">
          {f.cta}
          <ArrowRight size={16} />
        </Link>
      </Button>
      <Button asChild variant="ghost">
        <Link href="/">{f.more}</Link>
      </Button>
    </section>
  );
}
