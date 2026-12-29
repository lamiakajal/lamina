import assert from "node:assert/strict";
import { test } from "node:test";
import { LANGS } from "../src/lib/i18n/lang";
import { speciesText } from "../src/lib/i18n/content/lookup";
import { PAGE_BY_SLUG, SPECIES_PAGES, neighbours, speciesPath } from "../src/lib/speciesPages";
import { ZONES } from "../src/lib/zones";

test("every real animal gets a page with a clean, unique address", () => {
  assert.ok(SPECIES_PAGES.length >= 80, `only ${SPECIES_PAGES.length} pages`);
  const slugs = SPECIES_PAGES.map((p) => p.slug);
  assert.equal(new Set(slugs).size, slugs.length);
  for (const s of slugs) assert.match(s, /^[a-z0-9]+(-[a-z0-9]+)*$/);
  assert.equal(PAGE_BY_SLUG.size, slugs.length);
});

test("every animal name is on some page (a repeated name shares the first page)", () => {
  const names = new Set(SPECIES_PAGES.map((p) => p.species.name));
  for (const z of ZONES) for (const s of z.species) assert.ok(names.has(s.name), s.name);
});

test("addresses: English at /species, the rest under their code", () => {
  assert.equal(speciesPath("en", "blobfish"), "/species/blobfish");
  assert.equal(speciesPath("bn", "blobfish"), "/bn/species/blobfish");
});

test("every page has a translated name and note in every language", () => {
  for (const l of LANGS) {
    for (const p of SPECIES_PAGES) {
      const t = speciesText(l.code, p.species);
      assert.ok(t.name.trim() && t.note.trim(), `${l.code} ${p.slug}`);
    }
  }
});

test("every animal has a previous and a next one, and the list wraps round", () => {
  const first = SPECIES_PAGES[0];
  const last = SPECIES_PAGES[SPECIES_PAGES.length - 1];
  assert.equal(neighbours(first.slug)?.prev.slug, last.slug);
  assert.equal(neighbours(last.slug)?.next.slug, first.slug);
  assert.equal(neighbours(first.slug)?.next.slug, SPECIES_PAGES[1].slug);
  assert.equal(neighbours("no-such-animal"), null);
});
