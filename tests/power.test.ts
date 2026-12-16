import assert from "node:assert/strict";
import { test } from "node:test";
import { autoLow, lowFor } from "../src/lib/power";

const strong = { coarse: false, width: 1440, cores: 8, memory: 8 };

test("a strong desktop is not treated as low-end", () => {
  assert.equal(autoLow(strong), false);
});

test("phones, narrow screens and modest machines are low-end", () => {
  assert.equal(autoLow({ ...strong, coarse: true }), true);
  assert.equal(autoLow({ ...strong, width: 600 }), true);
  assert.equal(autoLow({ ...strong, cores: 4 }), true);
  assert.equal(autoLow({ ...strong, memory: 4 }), true);
});

test("the visitor's choice beats the automatic rule", () => {
  assert.equal(lowFor("auto", true), true);
  assert.equal(lowFor("auto", false), false);
  assert.equal(lowFor("light", false), true);
  assert.equal(lowFor("full", true), false);
});
