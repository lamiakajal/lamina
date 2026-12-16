import test from "node:test";
import assert from "node:assert/strict";
import { langOrDefault, welcomeEmail } from "../src/lib/mail";

test("unknown language falls back to English", () => {
  assert.equal(langOrDefault("xx"), "en");
  assert.equal(langOrDefault(undefined), "en");
  assert.equal(langOrDefault("bn"), "bn");
});

test("the visitor's name cannot inject markup", () => {
  const m = welcomeEmail("en", '<script>alert(1)</script>');
  assert.ok(!m.html.includes("<script>"));
  assert.ok(m.html.includes("&lt;script&gt;"));
});

test("every language has a subject and RTL ones set dir", () => {
  for (const l of ["en", "bn", "zh", "ar", "ur", "it", "de"] as const) {
    assert.ok(welcomeEmail(l, "A").subject.length > 3);
  }
  assert.ok(welcomeEmail("ar", "A").html.includes('dir="rtl"'));
});
