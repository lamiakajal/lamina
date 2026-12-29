// The leaderboard: rules only, so they can be tested. Nobody types a name: each visitor gets a made-up
// one ("Brave Narwhal 482"), so no personal details and no rude words can end up on the board.
// The numbers are reported by the visitor's own browser, so the board is for fun, not a contest.
import { REAL_COUNT } from "./badges";

const ADJECTIVES = [
  "Brave", "Calm", "Curious", "Bright", "Swift", "Quiet", "Bold", "Gentle", "Lucky", "Sunny", "Clever", "Steady",
  "Silver", "Coral", "Deep", "Misty", "Wild", "Kind", "Happy", "Rapid", "Shiny", "Wise", "Cosmic", "Dreamy",
] as const;
const ANIMALS = [
  "Narwhal", "Manta", "Otter", "Dolphin", "Seahorse", "Turtle", "Octopus", "Orca", "Starfish", "Jelly", "Squid", "Puffin",
  "Walrus", "Krill", "Marlin", "Barnacle", "Clam", "Urchin", "Pelican", "Guppy", "Lobster", "Seal", "Tuna", "Eel",
] as const;

/** A new made-up name. `rand` gives numbers from 0 up to (not including) 1, like Math.random. */
export function makeName(rand: () => number = Math.random): string {
  const pick = <T,>(list: readonly T[]) => list[Math.min(list.length - 1, Math.floor(rand() * list.length))];
  return `${pick(ADJECTIVES)} ${pick(ANIMALS)} ${100 + Math.min(899, Math.floor(rand() * 900))}`;
}

const ADJ = new Set<string>(ADJECTIVES);
const ANI = new Set<string>(ANIMALS);

/** True only for names this file could have made. Anything else a client sends is refused. */
export function isValidName(name: unknown): name is string {
  if (typeof name !== "string") return false;
  const [a, b, n, extra] = name.split(" ");
  return extra === undefined && ADJ.has(a) && ANI.has(b) && /^\d{2,4}$/.test(n ?? "");
}

export const MAX_QUIZ = 10;
export const MAX_DEPTH = 11000;
export const TOP = 20;

export type Entry = { id: string; name: string; animals: number; depth: number; quiz: number };
export type Row = Pick<Entry, "name" | "animals" | "depth" | "quiz">;
export type Checked = { ok: true; entry: Entry } | { ok: false; error: string };

const whole = (v: unknown, max: number): number | null =>
  typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= max ? Math.floor(v) : null;

export function validateEntry(body: unknown): Checked {
  if (!body || typeof body !== "object") return { ok: false, error: "Invalid request." };
  const b = body as Record<string, unknown>;
  if (typeof b.id !== "string" || !/^[a-z0-9-]{16,40}$/.test(b.id)) return { ok: false, error: "Invalid id." };
  if (!isValidName(b.name)) return { ok: false, error: "Invalid name." };
  const animals = whole(b.animals, REAL_COUNT);
  const depth = whole(b.depth, MAX_DEPTH);
  const quiz = whole(b.quiz, MAX_QUIZ);
  if (animals === null || depth === null || quiz === null) return { ok: false, error: "Invalid numbers." };
  return { ok: true, entry: { id: b.id, name: b.name, animals, depth, quiz } };
}

/** Most animals first; then the deepest; then the best quiz. The earlier score wins a tie. */
export function compareRows(a: Row & { at?: number }, b: Row & { at?: number }): number {
  return b.animals - a.animals || b.depth - a.depth || b.quiz - a.quiz || (a.at ?? 0) - (b.at ?? 0);
}

/** A small limiter: at most `max` tries per `windowMs` for each key. Returns true when this try is one too many. */
export function limited(hits: Map<string, { n: number; start: number }>, key: string, now: number, max: number, windowMs: number): boolean {
  const hit = hits.get(key);
  if (!hit || now - hit.start > windowMs) {
    hits.set(key, { n: 1, start: now });
    return false;
  }
  hit.n += 1;
  return hit.n > max;
}
