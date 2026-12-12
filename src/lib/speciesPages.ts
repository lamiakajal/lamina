// One page for every real animal in the field guide, in every language.
import { DEFAULT_LANG, type LangCode } from "./i18n/lang";
import { ZONES, type Species } from "./zones";

export type SpeciesPage = { slug: string; zoneId: string; zoneIndex: number; species: Species };

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

/** The address part for an animal: its picture's name, or its English name. */
export const slugOf = (s: Species) => slugify(s.file ?? s.name);

const seen = new Set<string>();
export const SPECIES_PAGES: SpeciesPage[] = [];
ZONES.forEach((z, zoneIndex) => {
  for (const species of z.species) {
    const slug = slugOf(species);
    if (!slug || seen.has(slug)) continue; // a name used twice keeps its first page
    seen.add(slug);
    SPECIES_PAGES.push({ slug, zoneId: z.id, zoneIndex, species });
  }
});

export const PAGE_BY_SLUG: ReadonlyMap<string, SpeciesPage> = new Map(SPECIES_PAGES.map((p) => [p.slug, p]));

/** English is at /species/..., the others under their code. */
export const speciesPath = (lang: LangCode, slug: string) =>
  lang === DEFAULT_LANG ? `/species/${slug}` : `/${lang}/species/${slug}`;
