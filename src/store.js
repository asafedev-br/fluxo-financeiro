const KEY = "fluxo-financeiro:v1";

/** Persistência local. Os dados nunca saem do navegador. */
export function loadTransactions(storage = globalThis.localStorage) {
  try {
    const raw = storage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveTransactions(list, storage = globalThis.localStorage) {
  storage.setItem(KEY, JSON.stringify(list));
}

export function clearTransactions(storage = globalThis.localStorage) {
  storage.removeItem(KEY);
}
