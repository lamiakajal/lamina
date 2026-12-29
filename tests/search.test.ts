import assert from "node:assert/strict";
import { test } from "node:test";
import { LANGS } from "../src/lib/i18n/lang";
import { fold, searchSpecies } from "../src/lib/search";
import { SPECIES_PAGES } from "../src/lib/speciesPages";

test("fold ignores case, accents and extra spaces", () => {
  assert.equal(fold("  Così   Più "), "cosi piu");
});

test("nothing typed finds nothing", () => {
  assert.deepEqual(searchSpecies("en", ""), []);
  assert.deepEqual(searchSpecies("en", "   "), []);
});

test("an English name finds its animal first", () => {
  const first = SPECIES_PAGES[0];
  const hits = searchSpecies("en", first.species.name);
  assert.ok(hits.length > 0);
  assert.equal(hits[0].slug, first.slug);
});

test("the Latin name works in every language", () => {
  const p = SPECIES_PAGES[SPECIES_PAGES.length - 1];
  for (const l of LANGS) {
    const hits = searchSpecies(l.code, p.species.latin);
    assert.ok(
      hits.some((h) => h.slug === p.slug),
      `${l.code} did not find ${p.species.latin}`,
    );
  }
});

test("results are capped, ordered by how well they match, and nonsense finds nothing", () => {
  assert.ok(searchSpecies("en", "a", 5).length <= 5);
  assert.deepEqual(searchSpecies("en", "zzzqqqxxx"), []);
  const hits = searchSpecies("en", "fish", 20);
  const starts = hits.map((h) => fold(h.name).startsWith("fish"));
  // once a result no longer starts with the word, no later one may
  assert.equal(starts.join(",").includes("false,true"), false);
});
