import assert from "node:assert/strict";
import { test } from "node:test";
import { addErrorReporter, reportError, toError } from "../src/lib/report";

// the console output is noise in a test run
const quiet = <T,>(fn: () => T): T => {
  const original = console.error;
  console.error = () => {};
  try {
    return fn();
  } finally {
    console.error = original;
  }
};

test("anything thrown becomes a real Error", () => {
  const e = new Error("x");
  assert.equal(toError(e), e);
  assert.equal(toError("boom").message, "boom");
  assert.equal(toError({ a: 1 }).message, '{"a":1}');
  assert.equal(toError(undefined).message, "Unknown error");
  assert.equal(toError({}).message, "Unknown error");
  assert.equal(toError("").message, "Unknown error");
});

test("a reporter hears about an error with where it happened", () => {
  const got: string[] = [];
  const remove = addErrorReporter((err, info) => got.push(`${info.where}:${err.message}`));
  quiet(() => reportError(new Error("one"), { where: "scene" }));
  assert.deepEqual(got, ["scene:one"]);
  remove();
  quiet(() => reportError(new Error("two"), { where: "scene" }));
  assert.deepEqual(got, ["scene:one"], "a removed reporter hears nothing");
});

test("the same error is told only once, however many boundaries it passes", () => {
  let n = 0;
  const remove = addErrorReporter(() => n++);
  const err = new Error("again");
  quiet(() => {
    reportError(err, { where: "a" });
    reportError(err, { where: "b" });
  });
  remove();
  assert.equal(n, 1);
});

test("a reporter that throws does not stop the others or break reporting", () => {
  let heard = false;
  const r1 = addErrorReporter(() => {
    throw new Error("broken reporter");
  });
  const r2 = addErrorReporter(() => {
    heard = true;
  });
  quiet(() => reportError(new Error("real"), { where: "x" }));
  r1();
  r2();
  assert.equal(heard, true);
});
