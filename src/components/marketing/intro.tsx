"use client";
// O diálogo controla a reprodução e interrompe o vídeo ao fechar.
import { useRef } from "react";
import { Play, X } from "lucide-react";
import { funnel } from "@/content/funnel";
import { site } from "@/content/site";
import { Button } from "@/components/ui/button";
export function Intro() {
  const dialog = useRef<HTMLDialogElement>(null),
    video = useRef<HTMLVideoElement>(null);
  return (
    <>
      <Button
        className="min-h-14 px-6 gap-4"
        onClick={() => {
          dialog.current?.showModal();
          void video.current?.play().catch(() => {
            // Fechar o diálogo durante o carregamento cancela o play. Os controles permitem tentar novamente.
          });
        }}
      >
        <Play size={18} fill="currentColor" />
        {site.play}
      </Button>
      <dialog
        aria-label={site.play}
        ref={dialog}
        className="bg-bg text-text max-h-[94dvh] w-[min(94vw,960px)] backdrop:bg-black/90"
        onClose={() => video.current?.pause()}
      >
        <div className="flex justify-between items-center px-4 text-xs">
          {site.video}
          <Button
            variant="icon"
            aria-label={site.close}
            onClick={() => dialog.current?.close()}
          >
            <X />
          </Button>
        </div>
        <video
          ref={video}
          controls
          controlsList="nodownload"
          disablePictureInPicture
          playsInline
          preload="none"
          src={funnel.src}
          poster={funnel.poster}
          aria-label={site.video}
          className="w-full max-h-[calc(94dvh-120px)] aspect-[4/3] object-contain bg-black"
        />
        <Button asChild className="my-3">
          <a href="#planos" onClick={() => dialog.current?.close()}>
            {funnel.cta}
          </a>
        </Button>
      </dialog>
    </>
  );
}
