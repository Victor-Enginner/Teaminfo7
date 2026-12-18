// Acesso tolerante a storage bloqueado (cookies/site data desativados,
// navegação privada ou contexto incorporado). Sem try/catch, qualquer
// leitura/escrita lança SecurityError e derruba a árvore de client components.

function read(get: () => Storage, key: string): string | null {
  try {
    return get().getItem(key);
  } catch {
    return null;
  }
}

function write(get: () => Storage, key: string, value: string): void {
  try {
    get().setItem(key, value);
  } catch {
    // Storage indisponível: o estado segue só em memória.
  }
}

function remove(get: () => Storage, key: string): void {
  try {
    get().removeItem(key);
  } catch {
    // Storage indisponível.
  }
}

const session = () => window.sessionStorage;
const local = () => window.localStorage;

export function hasSession(): boolean {
  try {
    window.sessionStorage.setItem("__sete_probe__", "1");
    window.sessionStorage.removeItem("__sete_probe__");
    return true;
  } catch {
    return false;
  }
}

export const getSession = (key: string) => read(session, key);
export const setSession = (key: string, value: string) => write(session, key, value);
export const removeSession = (key: string) => remove(session, key);

export const getLocal = (key: string) => read(local, key);
export const setLocal = (key: string, value: string) => write(local, key, value);
export const removeLocal = (key: string) => remove(local, key);
