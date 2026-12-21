import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { DIVER_PHOTOS } from "../src/lib/diverPhotos";

const files = [
  ...Object.values(DIVER_PHOTOS).filter((p) => p !== null).map((p) => p!.src),
  "/images/rides/submarine.webp",
];

for (const src of files) {
  test(`${src} exists, is a light WebP`, () => {
    const path = `public${src}`;
    assert.ok(existsSync(path), `${path} is missing`);
    const bytes = readFileSync(path);
    assert.equal(bytes.subarray(0, 4).toString(), "RIFF");
    assert.equal(bytes.subarray(8, 12).toString(), "WEBP");
    assert.ok(bytes.length < 400 * 1024, "keep ride pictures under 400 KB");
  });
}

test("the picture divers have a sensible shape and size", () => {
  for (const p of Object.values(DIVER_PHOTOS)) {
    if (!p) continue;
    assert.ok(p.aspect > 1 && p.aspect < 3);
    assert.ok(p.size > 0.2 && p.size < 0.8);
  }
});
