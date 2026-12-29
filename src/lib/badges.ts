// Badges earned during a dive. What counts is worked out by plain rules here; the unlocked ones are
// kept in this browser only.
import { LEGENDS, ZONES } from "./zones";

export const BADGES = [
  { id: "twilight", depth: 200 },
  { id: "midnight", depth: 1000 },
  { id: "abyss", depth: 4000 },
  { id: "hadal", depth: 6000 },
  { id: "bottom", depth: 10900 },
  { id: "naturalist", animals: 10 },
  { id: "collector", animals: 40 },
  { id: "whole", animals: -1 }, // -1: every real animal
  { id: "legend" },
  { id: "quiz" },
  { id: "captain" },
  { id: "photographer" },
  { id: "diver" },
] as const;

export type BadgeId = (typeof BADGES)[number]["id"];

const REAL = new Set(ZONES.flatMap((z) => z.species.map((s) => s.name)));
const LEGEND_NAMES = new Set(LEGENDS.map((s) => s.name));
export const REAL_COUNT = REAL.size;
/** True for the names of real animals (the legends do not count). */
export const isRealAnimal = (name: string) => REAL.has(name);

/** Which badges these numbers deserve. The "captain", "photographer" and "diver" ones are unlocked directly. */
export function earnedBy(input: { depth: number; seen: readonly string[]; quizBest: number }): BadgeId[] {
  const real = input.seen.filter((n) => REAL.has(n)).length;
  const out: BadgeId[] = [];
  for (const b of BADGES) {
    if ("depth" in b && input.depth >= b.depth) out.push(b.id);
    if ("animals" in b && real >= (b.animals === -1 ? REAL_COUNT : b.animals)) out.push(b.id);
  }
  if (input.seen.some((n) => LEGEND_NAMES.has(n))) out.push("legend");
  if (input.quizBest >= 5) out.push("quiz");
  return out;
}

/* ---------- what this visitor has unlocked ---------- */

const KEY = "lamina-badges";
let unlocked: Record<string, number> = {};
let snapshot: Readonly<Record<string, number>> = {};
let loaded = false;
let last: { id: BadgeId; n: number } | null = null;
let counter = 0;
const listeners = new Set<() => void>();
const empty: Readonly<Record<string, number>> = {};

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    if (raw && typeof raw === "object") {
      for (const [k, v] of Object.entries(raw)) if (typeof v === "number") unlocked[k] = v;
    }
  } catch {}
  snapshot = { ...unlocked };
}

export function subscribeBadges(l: () => void): () => void {
  load();
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}
export const getBadges = () => {
  load();
  return snapshot;
};
export const getServerBadges = () => empty;
export const getLastBadge = () => last;
export const getServerLastBadge = () => null;

/** Unlocks a badge. A quiet one (used for what was already earned before) shows no pop-up. */
export function unlockBadge(id: BadgeId, quiet = false): boolean {
  load();
  if (unlocked[id]) return false;
  unlocked[id] = Date.now();
  snapshot = { ...unlocked };
  try {
    localStorage.setItem(KEY, JSON.stringify(unlocked));
  } catch {}
  if (!quiet) last = { id, n: ++counter };
  listeners.forEach((l) => l());
  return true;
}
