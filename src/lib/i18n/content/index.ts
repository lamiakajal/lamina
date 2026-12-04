import type { Zone } from "../../zones";
import type { LangCode } from "../lang";
import { useLang } from "../lang";
import { ar } from "./ar";
import { bn } from "./bn";
import { de } from "./de";
import { it } from "./it";
import type { Content, ZoneId } from "./types";
import { ur } from "./ur";
import { zh } from "./zh";

// English is the text already in zones.ts, so it has no entry here
const CONTENT: Partial<Record<LangCode, Content>> = { bn, zh, ar, ur, it, de };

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
