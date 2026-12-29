import assert from "node:assert/strict";
import { test } from "node:test";
import { REAL_COUNT } from "../src/lib/badges";
import { compareRows, isValidName, limited, makeName, validateEntry } from "../src/lib/leaderboard";

const good = { id: "abcdef-0123456789-xyz", name: "Brave Narwhal 482", animals: 12, depth: 1500.9, quiz: 4 };

test("every made-up name is a name the server accepts", () => {
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 500; i++) assert.ok(isValidName(makeName(rand)), makeName(rand));
  // the ends of the random range do not break it
  assert.ok(isValidName(makeName(() => 0)));
  assert.ok(isValidName(makeName(() => 0.999999999)));
});

test("a name somebody typed is refused", () => {
  for (const bad of ["Lamia Kajal", "Brave Narwhal", "Brave Narwhal 1", "Brave Narwhal 12345", "Brave Narwhal 482 extra", "brave narwhal 482", "<b>x</b>", "", 5, null]) {
    assert.equal(isValidName(bad), false, String(bad));
  }
});

test("a good entry passes and the depth is rounded down", () => {
  const r = validateEntry(good);
  assert.ok(r.ok);
  if (r.ok) assert.equal(r.entry.depth, 1500);
});

test("numbers that are out of range, not numbers or missing are refused", () => {
  for (const patch of [{ animals: REAL_COUNT + 1 }, { animals: -1 }, { animals: "9" }, { depth: 11001 }, { depth: NaN }, { quiz: 11 }, { quiz: undefined }, { id: "short" }, { id: "UPPER-CASE-IDENTIFIER" }]) {
    assert.equal(validateEntry({ ...good, ...patch }).ok, false, JSON.stringify(patch));
  }
  assert.equal(validateEntry(null).ok, false);
  assert.equal(validateEntry("x").ok, false);
  assert.equal(validateEntry({ ...good, animals: REAL_COUNT, depth: 11000, quiz: 10 }).ok, true);
});

test("the board orders by animals, then depth, then quiz, then who was first", () => {
  const rows = [
    { name: "a", animals: 5, depth: 100, quiz: 1, at: 3 },
    { name: "b", animals: 9, depth: 50, quiz: 0, at: 2 },
    { name: "c", animals: 5, depth: 900, quiz: 0, at: 1 },
    { name: "d", animals: 5, depth: 100, quiz: 1, at: 1 },
  ];
  assert.deepEqual([...rows].sort(compareRows).map((r) => r.name), ["b", "c", "d", "a"]);
});

test("the limiter allows a few tries and then says stop, until the window passes", () => {
  const hits = new Map<string, { n: number; start: number }>();
  const tries = Array.from({ length: 10 }, (_, i) => limited(hits, "ip", 1000 + i, 8, 60_000));
  assert.deepEqual(tries, [false, false, false, false, false, false, false, false, true, true]);
  assert.equal(limited(hits, "other", 1000, 8, 60_000), false);
  assert.equal(limited(hits, "ip", 1000 + 60_001, 8, 60_000), false);
});
