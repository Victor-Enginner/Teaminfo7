import { funnel as f } from "@/content/funnel";
import { site } from "@/content/site";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";
import { Play } from "lucide-react";
export default function Bridge() {
  return (
    <section className="bridge">
      <div>
        <small>
          {f.tag} · {site.time}
        </small>
        <h1>
          {f.title} <span>{site.brand}</span>
        </h1>
        <p>{f.pitch}</p>
        <Button asChild className="min-h-14 px-8">
          <Link href="/video">
            <Play size={17} />
            {f.watch}
          </Link>
        </Button>
      </div>
      <Image
        alt=""
        priority
        width={1280}
        height={1280}
        sizes="(max-width:680px) 68vw,44vw"
        src={f.poster}
      />
    </section>
  );
}
