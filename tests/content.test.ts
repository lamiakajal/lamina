import assert from "node:assert/strict";
import { test } from "node:test";
import { ar } from "../src/lib/i18n/content/ar";
import { bn } from "../src/lib/i18n/content/bn";
import { de } from "../src/lib/i18n/content/de";
import { it } from "../src/lib/i18n/content/it";
import { deep1 } from "../src/lib/i18n/content/species-deep1";
import { deep2 } from "../src/lib/i18n/content/species-deep2";
import { sunlight } from "../src/lib/i18n/content/species-sunlight";
import { ZONE_IDS, type Content, type SpeciesText } from "../src/lib/i18n/content/types";
import { ur } from "../src/lib/i18n/content/ur";
import { zh } from "../src/lib/i18n/content/zh";
import { LEGENDS, ZONES } from "../src/lib/zones";

const stories: Record<string, Content> = { bn, zh, ar, ur, it, de };
const packs = [sunlight, deep1, deep2];

for (const [code, story] of Object.entries(stories)) {
  test(`${code}: all five zone stories are complete`, () => {
    for (const id of ZONE_IDS) {
      const z = story.zones[id];
      assert.ok(z, `${id} is missing`);
      for (const [field, v] of Object.entries(z)) assert.ok(v.trim() !== "", `${id}.${field} is empty`);
    }
  });

  test(`${code}: every animal and legend card is translated`, () => {
    const all: SpeciesText = {};
    for (const p of packs) Object.assign(all, p[code as keyof typeof p] ?? {});
    const cards = [...ZONES.flatMap((z) => z.species), ...LEGENDS];
    // the same lookup the page uses: name plus the start of the note first, then the name alone
    const missing = cards.filter((s) => !(all[`${s.name}|${s.note.slice(0, 20)}`] ?? all[s.name])).map((s) => s.name);
    assert.deepEqual(missing, []);
  });
}

test("the zones keep the ids the translations expect", () => {
  assert.deepEqual(ZONES.map((z) => z.id), [...ZONE_IDS]);
});
