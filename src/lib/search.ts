// Search over the field guide, without React, so it can be tested. Names are matched in the
// visitor's language, in English and by Latin name, and accents are ignored (così = cosi).
import { speciesText } from "./i18n/content/lookup";
import type { LangCode } from "./i18n/lang";
import { SPECIES_PAGES } from "./speciesPages";

export type SearchHit = { slug: string; name: string; latin: string; zoneId: string; zoneIndex: number };

/** Lower case, no accents, single spaces. */
export const fold = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();

// how well one piece of text matches: 0 is best, null is no match
function rank(text: string, q: string): number | null {
  if (text.startsWith(q)) return 0;
  if (text.includes(` ${q}`)) return 1;
  if (text.includes(q)) return 2;
  return null;
}

/** The animals that fit what was typed, best matches first. Nothing typed, nothing found. */
export function searchSpecies(lang: LangCode, query: string, limit = 8): SearchHit[] {
  const q = fold(query);
  if (q.length < 1) return [];
  const found: { hit: SearchHit; score: number; order: number }[] = [];
  SPECIES_PAGES.forEach((p, order) => {
    const local = speciesText(lang, p.species);
    const names = [fold(local.name), fold(p.species.name), fold(p.species.latin)];
    let best: number | null = null;
    for (const n of names) {
      const r = rank(n, q);
      if (r !== null && (best === null || r < best)) best = r;
    }
    if (best === null) return;
    found.push({
      hit: { slug: p.slug, name: local.name, latin: p.species.latin, zoneId: p.zoneId, zoneIndex: p.zoneIndex },
      score: best,
      order,
    });
  });
  found.sort((a, b) => a.score - b.score || a.order - b.order);
  return found.slice(0, limit).map((f) => f.hit);
}
