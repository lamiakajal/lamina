import assert from "node:assert/strict";
import { test } from "node:test";
import { BADGES, REAL_COUNT, earnedBy } from "../src/lib/badges";
import { en } from "../src/lib/i18n/en";
import { LEGENDS, ZONES } from "../src/lib/zones";

const realNames = ZONES.flatMap((z) => z.species.map((s) => s.name));

test("every badge has a title and a description", () => {
  for (const b of BADGES) {
    assert.ok((en as Record<string, string>)[`badge.${b.id}`], `title of ${b.id}`);
    assert.ok((en as Record<string, string>)[`badge.${b.id}.d`], `description of ${b.id}`);
  }
});

test("depth badges unlock at their depth and not before", () => {
  const at = (depth: number) => earnedBy({ depth, seen: [], quizBest: 0 });
  assert.deepEqual(at(199), []);
  assert.deepEqual(at(200), ["twilight"]);
  assert.deepEqual(at(1000), ["twilight", "midnight"]);
  assert.equal(at(10935).includes("bottom"), true);
});

test("animal badges count real animals only", () => {
  const seen = (n: number) => earnedBy({ depth: 0, seen: [...new Set(realNames)].slice(0, n), quizBest: 0 });
  assert.equal(seen(9).includes("naturalist"), false);
  assert.equal(seen(10).includes("naturalist"), true);
  assert.equal(seen(40).includes("collector"), true);
  assert.equal(seen(REAL_COUNT - 1).includes("whole"), false);
  assert.equal(seen(REAL_COUNT).includes("whole"), true);
  // a legend is not a real animal
  assert.equal(earnedBy({ depth: 0, seen: LEGENDS.map((l) => l.name), quizBest: 0 }).includes("naturalist"), false);
});

test("a legend and a perfect quiz each earn their badge", () => {
  assert.deepEqual(earnedBy({ depth: 0, seen: [LEGENDS[0].name], quizBest: 4 }), ["legend"]);
  assert.deepEqual(earnedBy({ depth: 0, seen: [], quizBest: 5 }), ["quiz"]);
});
