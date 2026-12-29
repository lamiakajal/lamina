import assert from "node:assert/strict";
import { test } from "node:test";
import { buildEnvelope, envelopeUrl, parseDsn, sentryReporter } from "../src/lib/sentry";

const DSN = "https://abc123@o42.ingest.sentry.io/7654321";

test("a good DSN is understood, bad ones are not", () => {
  assert.deepEqual(parseDsn(DSN), { key: "abc123", host: "o42.ingest.sentry.io", project: "7654321", protocol: "https:" });
  for (const bad of [undefined, "", "nonsense", "https://o42.ingest.sentry.io/7654321", "https://abc@host/notanumber", "ftp://abc@host/1"]) {
    assert.equal(parseDsn(bad), null);
  }
});

test("the envelope address carries the key and the project", () => {
  const d = parseDsn(DSN)!;
  assert.equal(envelopeUrl(d), "https://o42.ingest.sentry.io/api/7654321/envelope/?sentry_key=abc123&sentry_version=7");
});

test("an envelope is three JSON lines with the error in the last", () => {
  const d = parseDsn(DSN)!;
  const lines = buildEnvelope(d, new TypeError("boom"), { where: "scene" }, { url: "https://x.test/", time: 1_700_000_000_000 }).split("\n");
  assert.equal(lines.length, 3);
  const [head, item, event] = lines.map((l) => JSON.parse(l));
  assert.equal(head.dsn, DSN);
  assert.equal(item.type, "event");
  assert.equal(event.exception.values[0].type, "TypeError");
  assert.equal(event.exception.values[0].value, "boom");
  assert.equal(event.tags.where, "scene");
  assert.equal(event.event_id.length, 32);
});

test("the reporter sends each message once and at most ten in all", () => {
  const sent: string[] = [];
  const report = sentryReporter(parseDsn(DSN)!, (url) => sent.push(url));
  report(new Error("same"), { where: "a" });
  report(new Error("same"), { where: "a" });
  assert.equal(sent.length, 1);
  for (let i = 0; i < 30; i++) report(new Error(`e${i}`), { where: "a" });
  assert.equal(sent.length, 10);
});
