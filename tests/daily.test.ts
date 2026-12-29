import assert from "node:assert/strict";
import { test } from "node:test";
import { dailyIndex, dayNumber, depthGap } from "../src/lib/daily";

test("the day number is the same all day and steps at midnight UTC", () => {
  assert.equal(dayNumber(new Date("2026-12-24T00:00:00Z")), dayNumber(new Date("2026-12-24T23:59:59Z")));
  assert.equal(dayNumber(new Date("2026-12-25T00:00:00Z")), dayNumber(new Date("2026-12-24T12:00:00Z")) + 1);
});

test("every item comes up once before any repeats, for any size of list", () => {
  for (const n of [1, 2, 6, 31, 62, 85, 90]) {
    const seen = new Set<number>();
    for (let d = 20_000; d < 20_000 + n; d++) {
      const i = dailyIndex(d, n);
      assert.ok(i >= 0 && i < n);
      seen.add(i);
    }
    assert.equal(seen.size, n, `n=${n}`);
  }
});

test("two days in a row show different items, and a salt shifts the choice", () => {
  assert.notEqual(dailyIndex(20_000, 85), dailyIndex(20_001, 85));
  assert.notEqual(dailyIndex(20_000, 85, 0), dailyIndex(20_000, 85, 3));
});

test("negative days and an empty list do not break it", () => {
  assert.equal(dailyIndex(-5, 0), 0);
  assert.ok(dailyIndex(-5, 7) >= 0);
});

test("depth gap compares the middle of two layers", () => {
  assert.equal(depthGap({ from: 0, to: 200 }, { from: 200, to: 1000 }), 500);
  assert.equal(depthGap({ from: 200, to: 1000 }, { from: 0, to: 200 }), -500);
  assert.equal(depthGap({ from: 0, to: 200 }, { from: 0, to: 200 }), 0);
});
