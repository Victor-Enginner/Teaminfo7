// Endereço único da fila de testes. TEST_URL manda; sem ele, o padrão local.
// O objetivo é que a mesma suíte rode contra um build isolado ou contra a prévia,
// sem porta fixa espalhada pelos arquivos.

export const TEST_URL = (process.env.TEST_URL || "").replace(/\/+$/, "");
export const baseUrl = TEST_URL || "http://localhost:3076";
export const externalServer = Boolean(TEST_URL);

export function freePort() {
  return new Promise((resolve, reject) => {
    import("node:net").then(({ createServer }) => {
      const srv = createServer();
      srv.once("error", reject);
      srv.listen(0, "127.0.0.1", () => {
        const { port } = srv.address();
        srv.close(() => resolve(port));
      });
    }, reject);
  });
}

export async function waitForServer(url, { timeout = 90000, child } = {}) {
  const started = Date.now();
  while (Date.now() - started < timeout) {
    if (child && child.exitCode !== null)
      throw new Error(`Servidor encerrou com código ${child.exitCode}`);
    const response = await fetch(url).catch(() => null);
    if (response?.ok) return response;
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error(`Servidor não respondeu em ${url} (${timeout} ms)`);
}

export function describeTarget() {
  return externalServer
    ? `TEST_URL=${baseUrl}`
    : `servidor local próprio (${baseUrl})`;
}
