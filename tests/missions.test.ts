import assert from "node:assert/strict";
import { test } from "node:test";
import { freshState, localDay, missionsFor, parseState, progress } from "../src/lib/missions";
import { ZONES } from "../src/lib/zones";

const first = ZONES[0].species[0].name;
const second = ZONES[0].species[1].name;
const deep = ZONES[4].species[0].name;

test("a day always has the same three missions, and they change from day to day", () => {
  const a = missionsFor(20_000);
  assert.deepEqual(a, missionsFor(20_000));
  assert.deepEqual(a.map((m) => m.id), ["meet", "depth", "zone"]);
  assert.ok(a[0].target >= 2 && a[0].target <= 5);
  assert.ok(a[2].zone! >= 0 && a[2].zone! < ZONES.length);
  const sets = new Set(Array.from({ length: 30 }, (_, i) => JSON.stringify(missionsFor(20_000 + i))));
  assert.ok(sets.size > 5, "the missions hardly change");
});

test("only animals met after the day started count", () => {
  const state = freshState(1, [first]); // met before today
  const meet = { id: "meet", target: 2 } as const;
  assert.equal(progress(meet, state, [first]).value, 0);
  assert.equal(progress(meet, state, [first, second]).value, 1);
  assert.equal(progress(meet, state, [first, second, deep]).done, true);
});

test("legends and made-up names do not count as animals", () => {
  const state = freshState(1, []);
  assert.equal(progress({ id: "meet", target: 3 }, state, ["Not an animal"]).value, 0);
});

test("the depth mission follows the deepest point and never goes past its target", () => {
  const state = { ...freshState(1, []), depth: 1500.7 };
  const p = progress({ id: "depth", target: 1000 }, state, []);
  assert.deepEqual(p, { value: 1000, target: 1000, done: true });
  assert.equal(progress({ id: "depth", target: 4000 }, state, []).value, 1500);
});

test("the layer mission needs a new animal from that layer", () => {
  const state = freshState(1, []);
  const m = { id: "zone", target: 1, zone: 4 } as const;
  assert.equal(progress(m, state, [first]).done, false);
  assert.equal(progress(m, state, [first, deep]).done, true);
});

test("saved state that is damaged is ignored", () => {
  assert.equal(parseState(null), null);
  assert.equal(parseState({ day: "x", depth: 1, seen0: [] }), null);
  assert.deepEqual(parseState({ day: 5, depth: -3, seen0: ["a", 7, "b"] }), { day: 5, depth: 0, seen0: ["a", "b"] });
});

test("the day turns over at the visitor's midnight", () => {
  const a = new Date(2026, 11, 24, 0, 5); // local time
  const b = new Date(2026, 11, 24, 23, 55);
  const c = new Date(2026, 11, 25, 0, 5);
  assert.equal(localDay(a), localDay(b));
  assert.equal(localDay(c), localDay(a) + 1);
});
