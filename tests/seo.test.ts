import assert from "node:assert/strict";
import { existsSync, statSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import sitemap from "../src/app/sitemap";
import { LANGS, pathFor } from "../src/lib/i18n/lang";
import { META } from "../src/lib/i18n/meta";
import { SPECIES_PAGES } from "../src/lib/speciesPages";

test("every language has a title and description of a sensible length", () => {
  for (const l of LANGS) {
    const m = META[l.code];
    assert.ok(m.title.length >= 20 && m.title.length <= 90, `${l.code} title is ${m.title.length} characters`);
    assert.ok(m.description.length >= 60 && m.description.length <= 260, `${l.code} description is ${m.description.length} characters`);
  }
});

test("English is at the root and the others under their code", () => {
  assert.equal(pathFor("en"), "/");
  assert.equal(pathFor("bn"), "/bn");
});

test("the sitemap lists every language and each lists all the others", () => {
  const map = sitemap();
  assert.equal(map.length, LANGS.length * (1 + SPECIES_PAGES.length));
  for (const entry of map) {
    const langs = Object.keys(entry.alternates?.languages ?? {}).sort();
    assert.deepEqual(langs, [...LANGS.map((l) => l.code), "x-default"].sort());
  }
});

test("every language has its own link-preview picture, light enough for chat apps", () => {
  for (const l of LANGS) {
    const file = join(process.cwd(), "public", "og", `${l.code}.jpg`);
    assert.ok(existsSync(file), `${l.code}.jpg is missing`);
    assert.ok(statSync(file).size < 300 * 1024, `${l.code}.jpg is over 300 KB`);
  }
});
