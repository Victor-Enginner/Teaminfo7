import { admin } from "@/content/admin";

export function Feedback({ ok, erro }: { ok?: string; erro?: string }) {
  if (ok) return <p role="status" className="admin-ok">{admin.saved}</p>;
  if (erro)
    return (
      <p role="alert" className="admin-err">
        {erro === "arquivo"
          ? admin.fileError
          : erro === "video"
            ? admin.videoError
            : admin.invalid}
      </p>
    );
  return null;
}
