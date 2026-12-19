import assert from "node:assert/strict";
import { test } from "node:test";
import { AIR_RESUME, SUIT_DEPTH, airDrain, stepAir, suitAt } from "../src/lib/diver";

test("the pressure suit starts at its depth", () => {
  assert.equal(suitAt(SUIT_DEPTH - 1), "wetsuit");
  assert.equal(suitAt(SUIT_DEPTH), "pressure");
  assert.equal(suitAt(10900), "pressure");
});

test("floating still uses less air, and the pressure suit lasts longer", () => {
  assert.ok(airDrain("wetsuit", false) < airDrain("wetsuit", true));
  assert.ok(airDrain("pressure", true) < airDrain("wetsuit", true));
});

test("a full wetsuit tank lasts about two minutes of swimming", () => {
  let st = { air: 1, empty: false };
  let seconds = 0;
  while (!st.empty && seconds < 1000) {
    st = stepAir(st.air, st.empty, "wetsuit", true, 1);
    seconds++;
  }
  assert.equal(seconds, 120);
});

test("an empty diver drifts and gets control back only after some air returns", () => {
  let st = stepAir(0, true, "wetsuit", false, 1);
  assert.equal(st.empty, true);
  let n = 0;
  while (st.empty && n < 100) {
    st = stepAir(st.air, st.empty, "wetsuit", false, 1);
    n++;
  }
  assert.ok(st.air >= AIR_RESUME);
  assert.ok(n <= Math.ceil(AIR_RESUME * 20) + 1);
});
