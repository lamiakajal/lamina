import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { DIVER_MODELS } from "../src/lib/diverModelList";

for (const [who, m] of Object.entries(DIVER_MODELS)) {
  if (!m) continue;
  test(`the ${who} diver model exists, is a glb, is light and is credited`, () => {
    const path = `public/models/${m.file}.glb`;
    assert.ok(existsSync(path), `${path} is missing`);
    const bytes = readFileSync(path);
    assert.equal(bytes.subarray(0, 4).toString(), "glTF");
    assert.ok(bytes.length < 6 * 1024 * 1024, "model should stay under 6 MB for phones");
    assert.ok(m.creditName && m.creditUrl.startsWith("https://") && m.credit.length > 10, "the credit must stay");
    assert.ok(m.size > 0.1 && m.size < 0.6);
  });
}
