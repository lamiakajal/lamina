import assert from "node:assert/strict";
import { test } from "node:test";
import { ar } from "../src/lib/i18n/ar";
import { bn } from "../src/lib/i18n/bn";
import { de } from "../src/lib/i18n/de";
import { en } from "../src/lib/i18n/en";
import { it } from "../src/lib/i18n/it";
import { ur } from "../src/lib/i18n/ur";
import { zh } from "../src/lib/i18n/zh";

const others: Record<string, Record<string, string>> = { bn, zh, ar, ur, it, de };
const slots = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join(",");

for (const [code, dict] of Object.entries(others)) {
  test(`${code}: same keys as English`, () => {
    const missing = Object.keys(en).filter((k) => !(k in dict));
    const extra = Object.keys(dict).filter((k) => !(k in en));
    assert.deepEqual({ missing, extra }, { missing: [], extra: [] });
  });

  test(`${code}: nothing empty, and every {slot} survived translation`, () => {
    const empty: string[] = [];
    const broken: string[] = [];
    for (const [k, v] of Object.entries(en)) {
      const t = dict[k];
      if (typeof t !== "string" || t.trim() === "") empty.push(k);
      else if (slots(t) !== slots(v)) broken.push(k);
    }
    assert.deepEqual({ empty, broken }, { empty: [], broken: [] });
  });
}
