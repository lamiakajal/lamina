// The visitor's progress on today's missions. Kept in this browser only (key "lamina-missions").
import { freshState, localDay, parseState, type DayState } from "./missions";

const KEY = "lamina-missions";

let state: DayState | null = null;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    state = parseState(JSON.parse(localStorage.getItem(KEY) ?? "null"));
  } catch {}
}

export function subscribeMissions(l: () => void): () => void {
  load();
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}
export const getMissionState = (): DayState | null => {
  load();
  return state;
};
export const getServerMissionState = (): DayState | null => null;

/** Called every second or so with what the visitor has met and how deep they are. Starts a new day when needed. */
export function touchMissions(seenNow: readonly string[], depth: number, now: Date = new Date()): DayState {
  load();
  const day = localDay(now);
  let next = state;
  if (!next || next.day !== day) next = freshState(day, seenNow);
  if (depth > next.depth) next = { ...next, depth };
  if (next !== state) {
    state = next;
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {}
    listeners.forEach((l) => l());
  }
  return state!;
}
