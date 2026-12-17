import { requireAccess } from "@/lib/access";
import { protectedLessonVideo } from "@/lib/media";
import { transaction } from "@/lib/db";
import Link from "next/link";
import { notFound } from "next/navigation";
import { studio as t } from "@/content/studio";
import "@/components/members/studio.css";
import { preview } from "@/content/preview";
import { z } from "zod";

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { user } = await requireAccess();
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const lesson = await transaction(
    user.id,
    async (c) =>
      (
        await c.query<{
          titulo: string;
          nivel: number;
          stream_id: string | null;
        }>("select titulo,nivel,stream_id from lessons where id=$1", [id])
      ).rows[0],
  );
  if (!lesson) notFound();
  const topic = preview.topics[lesson.nivel - 1];
  const video = protectedLessonVideo(lesson.stream_id) ?? (lesson.nivel === 1 ? "/api/app/intro" : null);
  return (
    <main className="workbench">
      <Link href="/app#aulas">{t.back}</Link>
      <small>{lesson.titulo}</small>
      <h1>{topic?.[0] ?? lesson.titulo}</h1>
      <p>{topic?.[1]}</p>
      {video ? (
        <video
          playsInline
          controls
          controlsList="nodownload"
          disablePictureInPicture
          src={video}
        />
      ) : (
        <p>{t.locked}</p>
      )}
    </main>
  );
}
