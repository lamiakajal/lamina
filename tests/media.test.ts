import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import manifest from "../src/lib/media.generated.json";
import { SPECIES } from "../src/lib/species";
import { LEGENDS, ZONES } from "../src/lib/zones";

const pub = (...p: string[]) => join(process.cwd(), "public", ...p);

test("every picture listed in the media manifest exists", () => {
  const missing = manifest.creatures.filter((f) => !existsSync(pub("creatures", `${f}.webp`)));
  assert.deepEqual(missing, []);
});

test("every video listed in the media manifest exists", () => {
  const missing = manifest.video.filter((f) => !existsSync(pub("video", `${f}.mp4`)));
  assert.deepEqual(missing, []);
});

test("every school in species.ts has its picture", () => {
  const missing = SPECIES.filter((s) => !manifest.creatures.includes(s.file)).map((s) => s.file);
  assert.deepEqual(missing, []);
});

test("every animal and legend card that names a picture has it", () => {
  const cards = [...ZONES.flatMap((z) => z.species), ...LEGENDS];
  const missing = cards.filter((s) => s.file && !manifest.creatures.includes(s.file)).map((s) => s.file);
  assert.deepEqual(missing, []);
});

test("every video the water layers use exists", () => {
  const src = readFileSync(join(process.cwd(), "src/components/VideoLayers.tsx"), "utf8");
  const names = [...src.matchAll(/\{ name: "([\w-]+)"/g)].map((m) => m[1]);
  assert.ok(names.length > 5, "could not read the layer table");
  // legend-palace is still to come; the page skips a clip that is not in the manifest, so it is allowed to be absent
  const pending = ["legend-palace"];
  const missing = names.filter((n) => !existsSync(pub("video", `${n}.mp4`)) && !pending.includes(n));
  assert.deepEqual(missing, []);
  for (const n of pending) assert.ok(!manifest.video.includes(n) || existsSync(pub("video", `${n}.mp4`)), `${n} is listed but missing`);
});

test("the music loops exist", () => {
  for (let i = 0; i < 5; i++) assert.ok(existsSync(pub("audio", `zone-${i}.mp3`)), `zone-${i}.mp3`);
});
