import assert from "node:assert/strict";
import { test } from "node:test";
import { BADGES, REAL_COUNT } from "../src/lib/badges";
import { certificateFacts, cleanName } from "../src/lib/certificate";

test("a visitor who has done nothing has an empty certificate", () => {
  const f = certificateFacts({}, 0);
  assert.equal(f.badges, 0);
  assert.equal(f.deepest, null);
  assert.equal(f.badgeTotal, BADGES.length);
  assert.equal(f.animalTotal, REAL_COUNT);
});

test("the deepest depth badge is the one shown", () => {
  const f = certificateFacts({ twilight: 1, midnight: 1, abyss: 1, quiz: 1 }, 12);
  assert.equal(f.deepest, "abyss");
  assert.equal(f.badges, 4);
  assert.equal(f.animals, 12);
});

test("animals never count above the total", () => {
  assert.equal(certificateFacts({}, REAL_COUNT + 50).animals, REAL_COUNT);
});

test("names are cleaned and limited", () => {
  assert.equal(cleanName("  Lamia \n  Kajal  "), "Lamia Kajal");
  assert.equal(cleanName("x".repeat(100)).length, 40);
  assert.equal(cleanName("\u0007bell"), "bell");
});
