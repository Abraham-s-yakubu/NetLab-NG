/**
 * JSON storage that never throws: browsers can block or fill storage, and the
 * app must keep working when they do. Pass () => localStorage or sessionStorage.
 */
export function readJson(storage, key, fallback) {
  try {
    const raw = storage().getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function writeJson(storage, key, value) {
  try {
    storage().setItem(key, JSON.stringify(value));
  } catch {
    // The value stays in memory for this visit.
  }
}
