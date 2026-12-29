import assert from "node:assert/strict";
import { test } from "node:test";
import { PLACES, isPlaceId, marineUrl } from "../src/lib/places";
import { MAX_DEPTH, chartX, pressureAtm, tempAt } from "../src/lib/telemetry";

test("places have unique ids and real coordinates", () => {
  assert.equal(new Set(PLACES.map((p) => p.id)).size, PLACES.length);
  for (const p of PLACES) {
    assert.ok(p.lat >= -90 && p.lat <= 90 && p.lon >= -180 && p.lon <= 180);
    assert.ok(marineUrl(p.id).includes(`latitude=${p.lat}`));
  }
});

test("only known place ids are accepted", () => {
  assert.ok(isPlaceId("mar"));
  assert.ok(!isPlaceId("../etc"));
  assert.ok(!isPlaceId(null));
});

test("pressure grows by about one atmosphere every ten metres", () => {
  assert.equal(pressureAtm(0), 1);
  assert.equal(pressureAtm(10_000), 1001);
});

test("temperature falls from the surface value towards 2 degrees and never below", () => {
  assert.equal(tempAt(0, 26), 26);
  assert.ok(tempAt(1000, 26) < 10);
  assert.ok(Math.abs(tempAt(MAX_DEPTH, 26) - 2) < 0.01);
  assert.equal(tempAt(500, 1), 2);
});

test("the chart position runs from 0 to 1 and is steady", () => {
  assert.equal(chartX(0), 0);
  assert.equal(chartX(MAX_DEPTH), 1);
  assert.ok(chartX(200) > chartX(100));
  assert.equal(chartX(-5), 0);
});
