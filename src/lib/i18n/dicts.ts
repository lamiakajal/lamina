// Every interface dictionary in one place, for pages built on the server (no hooks).
import { ar } from "./ar";
import { bn } from "./bn";
import { de } from "./de";
import { en, type Dict, type Key } from "./en";
import { it } from "./it";
import type { LangCode } from "./lang";
import { ur } from "./ur";
import { zh } from "./zh";

export const DICTS: Record<LangCode, Dict> = { en, bn, zh, ar, ur, it, de };

/** A word or sentence in the given language; falls back to English. */
export const tt = (lang: LangCode, key: Key): string => DICTS[lang][key] || en[key];
