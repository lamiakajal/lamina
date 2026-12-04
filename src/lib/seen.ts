// Which animals this visitor has met. Kept in this browser only.
const KEY = "lamina-seen";

let seen = new Set<string>();
let snapshot: readonly string[] = [];
let loaded = false;
const listeners = new Set<() => void>();
const empty: readonly string[] = [];

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    if (Array.isArray(raw)) seen = new Set(raw.filter((x): x is string => typeof x === "string"));
  } catch {}
  snapshot = [...seen];
}

function save() {
  snapshot = [...seen];
  try {
    localStorage.setItem(KEY, JSON.stringify(snapshot));
  } catch {}
  listeners.forEach((l) => l());
}

export function subscribeSeen(l: () => void): () => void {
  load();
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}
export const getSeen = (): readonly string[] => {
  load();
  return snapshot;
};
export const getServerSeen = (): readonly string[] => empty;

export function markSeen(name: string) {
  load();
  if (seen.has(name)) return;
  seen.add(name);
  save();
}

export function toggleSeen(name: string) {
  load();
  if (seen.has(name)) seen.delete(name);
  else seen.add(name);
  save();
}
