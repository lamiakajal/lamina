import assert from "node:assert/strict";
import { test } from "node:test";
import { FACT_SHEET, STATUSES, sizeText } from "../src/lib/factSheet";
import { PAGE_BY_SLUG } from "../src/lib/speciesPages";

test("every fact belongs to a real animal page and has sensible values", () => {
  for (const [slug, f] of Object.entries(FACT_SHEET)) {
    assert.ok(PAGE_BY_SLUG.has(slug), `${slug} is not an animal page`);
    assert.ok(f.maxM !== undefined || f.status !== undefined, `${slug} has nothing in it`);
    if (f.maxM !== undefined) assert.ok(f.maxM > 0 && f.maxM <= 35, `${slug} length ${f.maxM}`);
    if (f.status) assert.ok(STATUSES.includes(f.status), `${slug} status ${f.status}`);
  }
});

test("lengths under a metre are shown in centimetres", () => {
  assert.deepEqual(sizeText(0.35), { n: "35", unit: "cm" });
  assert.deepEqual(sizeText(2.5), { n: "2.5", unit: "m" });
  assert.deepEqual(sizeText(30), { n: "30", unit: "m" });
});
