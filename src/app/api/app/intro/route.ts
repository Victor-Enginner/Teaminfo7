import { currentUser, getAccess } from "@/lib/access";
import { limited } from "@/lib/rate-limit";
import { getTrial } from "@/lib/trial";
import { readFile } from "node:fs/promises";
import path from "node:path";

export async function GET() {
  const user = await currentUser();
  if (!user) return new Response(null, { status: 401 });
  const access = await getAccess();
  if (!access) {
    if (!user.email_verified_at) return new Response(null, { status: 403 });
    const trial = await getTrial(user.id).catch(() => null);
    if (!trial?.seconds) return new Response(null, { status: 403 });
  }
  if (await limited("intro:user:" + user.id, 30, 60_000)) {
    return new Response(null, {
      status: 429,
      headers: { "Cache-Control": "no-store" },
    });
  }
  try {
    const file = await readFile(
      path.join(process.cwd(), "private", "intro.mp4"),
    );
    const body = new Uint8Array(file);
    return new Response(body, {
      headers: {
        "Content-Type": "video/mp4",
        "Content-Length": String(body.byteLength),
        "Cache-Control": "private, no-store",
        "Content-Disposition": "inline",
        "X-Content-Type-Options": "nosniff",
        "X-Robots-Tag": "noindex, nofollow",
      },
    });
  } catch {
    return new Response(null, { status: 404 });
  }
}
