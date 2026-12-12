import assert from "node:assert/strict";
import { test } from "node:test";
import { validateJoin } from "../src/lib/validate";

const good = { name: "Lamia Kajal", email: "Lamia@Example.com ", role: "diver", message: "Hello", consent: true };

test("a complete form is accepted and tidied", () => {
  const r = validateJoin(good);
  assert.equal(r.ok, true);
  if (r.ok && !r.honeypot) {
    assert.equal(r.data.email, "lamia@example.com");
    assert.equal(r.data.name, "Lamia Kajal");
  } else assert.fail("expected real data");
});

test("each missing piece gets its own error", () => {
  const r = validateJoin({ name: "L", email: "nope", role: "pirate", message: "x".repeat(1001) });
  assert.equal(r.ok, false);
  if (!r.ok) assert.deepEqual(Object.keys(r.errors).sort(), ["consent", "email", "message", "name", "role"]);
});

test("the hidden field catches bots without storing anything", () => {
  const r = validateJoin({ ...good, company: "Acme" });
  assert.deepEqual(r, { ok: true, honeypot: true });
});

test("things that are not objects are refused", () => {
  for (const bad of [null, undefined, "text", 42, []]) {
    const r = validateJoin(bad);
    // an array is an object, but it carries no fields, so it fails on the fields
    assert.equal(r.ok, false);
  }
});

test("consent has to be exactly true", () => {
  assert.equal(validateJoin({ ...good, consent: "true" }).ok, false);
  assert.equal(validateJoin({ ...good, consent: 1 }).ok, false);
});
