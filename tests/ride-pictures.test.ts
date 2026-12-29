import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";

for (const src of ["/images/rides/submarine.webp"]) {
  test(`${src} exists, is a light WebP`, () => {
    const path = `public${src}`;
    assert.ok(existsSync(path), `${path} is missing`);
    const bytes = readFileSync(path);
    assert.equal(bytes.subarray(0, 4).toString(), "RIFF");
    assert.equal(bytes.subarray(8, 12).toString(), "WEBP");
    assert.ok(bytes.length < 400 * 1024, "keep ride pictures under 400 KB");
  });
}
