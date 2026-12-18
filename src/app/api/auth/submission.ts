export function authSubmission(request: Request) {
  const url = new URL(request.url);
  const origin = process.env.SITE_URL
    ? new URL(process.env.SITE_URL).origin
    : process.env.NETLIFY === "true"
      ? "https://setebr.netlify.app"
      : url.origin;
  if (
    request.headers.get("origin") !== origin ||
    request.headers.get("content-type")?.split(";")[0] !==
      "application/x-www-form-urlencoded"
  )
    return null;
  const plan = url.searchParams.get("plano") || "";
  const slug = /^[a-z0-9-]{1,50}$/.test(plan) ? plan : "";
  return { origin, slug };
}

export function redirect(location: string) {
  return new Response(null, {
    status: 303,
    headers: { Location: location, "Cache-Control": "no-store" },
  });
}
