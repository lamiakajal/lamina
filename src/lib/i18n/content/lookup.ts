// Animal names and notes in a chosen language, without React. The same lookup the cards use.
import type { LangCode } from "../lang";
import { deep1 } from "./species-deep1";
import { deep2 } from "./species-deep2";
import { sunlight } from "./species-sunlight";
import type { SpeciesText } from "./types";

const PACKS = [sunlight, deep1, deep2];
const cache = new Map<string, SpeciesText>();

function all(lang: LangCode): SpeciesText {
  let hit = cache.get(lang);
  if (!hit) {
    hit = {};
    for (const p of PACKS) Object.assign(hit, p[lang as keyof typeof p] ?? {});
    cache.set(lang, hit);
  }
  return hit;
}

export function speciesText<T extends { name: string; note: string }>(lang: LangCode, s: T): T {
  const found = all(lang);
  // two animals share a name (the abyssal grenadier), so the start of the note is tried first
  const t = found[`${s.name}|${s.note.slice(0, 20)}`] ?? found[s.name];
  return t ? { ...s, name: t.name, note: t.note } : s;
}
