const original = globalThis.fetch;
globalThis.fetch = async (url, config) => {
  const href = String(url?.url ?? url);
  if (!href.startsWith("https://api.abacatepay.com/"))
    return original(url, config);
  const id = "pix_test";
  const data = href.endsWith("/create")
    ? {
        id,
        devMode: true,
        amount: 10000,
        brCode: "TESTE",
        brCodeBase64:
          "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=",
        expiresAt: new Date(Date.now() + 900000).toISOString(),
      }
    : { id, status: "PAID" };
  return Response.json({ data });
};
