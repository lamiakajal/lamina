import type { Zone } from "../../zones";
import type { LangCode } from "../lang";
import { useLang } from "../provider";
import { ar } from "./ar";
import { bn } from "./bn";
import { de } from "./de";
import { it } from "./it";
import { deep1 } from "./species-deep1";
import { deep2 } from "./species-deep2";
import { sunlight } from "./species-sunlight";
import type { Content, SpeciesPack, SpeciesText, ZoneId } from "./types";
import { ur } from "./ur";
import { zh } from "./zh";

// English is the text already in zones.ts, so it has no entry here
const CONTENT: Partial<Record<LangCode, Content>> = { bn, zh, ar, ur, it, de };

// every group of animal translations; more are added as they are written
const PACKS: SpeciesPack[] = [sunlight, deep1, deep2];

const merged = new Map<string, SpeciesText>();
function speciesFor(lang: LangCode): SpeciesText {
  let all = merged.get(lang);
  if (!all) {
    all = {};
    for (const pack of PACKS) Object.assign(all, pack[lang as keyof SpeciesPack] ?? {});
    merged.set(lang, all);
  }
  return all;
}

/** Gives back a function that shows an animal card in the chosen language. The Latin name never changes. */
export function useSpeciesText(): <T extends { name: string; note: string }>(s: T) => T {
  const lang = useLang();
  const all = speciesFor(lang);
  return <T extends { name: string; note: string }>(s: T): T => {
    // two animals share a name (the abyssal grenadier), so the start of the note is tried first
    const hit = all[`${s.name}|${s.note.slice(0, 20)}`] ?? all[s.name];
    return hit ? { ...s, name: hit.name, note: hit.note } : s;
  };
}

/** A zone with its story in the chosen language. Anything not translated yet stays English. */
export function useZoneText(zone: Zone): Zone {
  const lang = useLang();
  const text = CONTENT[lang]?.zones[zone.id as ZoneId];
  return text ? { ...zone, ...text } : zone;
}

/** The story and cards of the current language, for the field guide. */
export function useContent(): Content | undefined {
  return CONTENT[useLang()];
}
