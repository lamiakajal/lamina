// Three small goals that change every day: meet some new animals, reach a depth, meet an animal in one layer.
// Pure rules, so they can be tested. The visitor's progress is kept by missionStore.ts, in this browser only.
import { isRealAnimal } from "./badges";
import { dailyIndex } from "./daily";
import { ZONES } from "./zones";

export type MissionId = "meet" | "depth" | "zone";
export type Mission = { id: MissionId; target: number; zone?: number };
/** What the visitor had when the day started, and how deep they have been since. */
export type DayState = { day: number; seen0: string[]; depth: number };

const DEPTHS = [200, 1000, 4000, 6000];

/** The day number in the visitor's own time zone, so "today" changes at their midnight. */
export const localDay = (d: Date) => Math.floor((d.getTime() - d.getTimezoneOffset() * 60_000) / 86_400_000);

export function missionsFor(day: number): Mission[] {
  return [
    { id: "meet", target: 2 + dailyIndex(day, 4, 1) }, // 2 to 5 animals
    { id: "depth", target: DEPTHS[dailyIndex(day, DEPTHS.length, 2)] },
    { id: "zone", target: 1, zone: dailyIndex(day, ZONES.length, 4) },
  ];
}

export const freshState = (day: number, seenNow: readonly string[]): DayState => ({ day, seen0: [...seenNow], depth: 0 });

export type Progress = { value: number; target: number; done: boolean };

export function progress(m: Mission, state: DayState, seenNow: readonly string[]): Progress {
  const before = new Set(state.seen0);
  const fresh = seenNow.filter((n) => isRealAnimal(n) && !before.has(n));
  let value = 0;
  if (m.id === "meet") value = fresh.length;
  else if (m.id === "depth") value = Math.floor(state.depth);
  else if (m.zone !== undefined) {
    const inZone = new Set(ZONES[m.zone].species.map((s) => s.name));
    value = fresh.filter((n) => inZone.has(n)).length;
  }
  value = Math.min(value, m.target);
  return { value, target: m.target, done: value >= m.target };
}

/** Reads what was saved. Anything that does not look right is dropped, so a damaged value never breaks the page. */
export function parseState(raw: unknown): DayState | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.day !== "number" || !Number.isFinite(r.day) || typeof r.depth !== "number" || !Array.isArray(r.seen0)) return null;
  return {
    day: r.day,
    depth: Math.max(0, r.depth),
    seen0: r.seen0.filter((x): x is string => typeof x === "string").slice(0, 400),
  };
}
