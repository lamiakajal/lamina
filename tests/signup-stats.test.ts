import assert from "node:assert/strict";
import { test } from "node:test";
import { signupStats } from "../src/lib/signupStats";

const now = new Date("2026-12-24T10:00:00Z");
const at = (d: string) => new Date(`${d}T12:00:00Z`);

test("counts the last 7 and 30 days, today included", () => {
  const rows = [
    { role: "student", createdAt: at("2026-12-24") },
    { role: "student", createdAt: at("2026-12-18") }, // 6 days ago: inside 7
    { role: "teacher", createdAt: at("2026-12-17") }, // 7 days ago: outside 7, inside 30
    { role: "teacher", createdAt: at("2026-11-25") }, // 29 days ago
    { role: "other", createdAt: at("2026-11-24") }, // 30 days ago: outside
  ];
  const s = signupStats(rows, now);
  assert.equal(s.last7, 2);
  assert.equal(s.last30, 4);
});

test("the chart has one entry per day, oldest first, with zeros filled in", () => {
  const s = signupStats([{ role: "a", createdAt: at("2026-12-24") }, { role: "a", createdAt: at("2026-12-24") }], now, 5);
  assert.deepEqual(
    s.perDay.map((d) => d.day),
    ["2026-12-20", "2026-12-21", "2026-12-22", "2026-12-23", "2026-12-24"],
  );
  assert.deepEqual(s.perDay.map((d) => d.n), [0, 0, 0, 0, 2]);
  assert.equal(s.busiest, 2);
});

test("roles are counted, most common first, and bad dates are ignored", () => {
  const s = signupStats(
    [
      { role: "b", createdAt: at("2026-12-24") },
      { role: "a", createdAt: at("2026-12-23") },
      { role: "a", createdAt: at("2026-12-22") },
      { role: "c", createdAt: "not a date" },
    ],
    now,
  );
  assert.deepEqual(s.byRole, [{ role: "a", n: 2 }, { role: "b", n: 1 }]);
});

test("no sign-ups gives zeros and a scale of at least 1", () => {
  const s = signupStats([], now);
  assert.equal(s.last7, 0);
  assert.equal(s.busiest, 1);
  assert.equal(s.perDay.length, 14);
});
