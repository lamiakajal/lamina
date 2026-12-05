"use client";

import { Fragment, useCallback, type ReactNode } from "react";
import { en, type Dict, type Key } from "./en";
import { useLang } from "./provider";
import type { LangCode } from "./lang";

export { LANGS, type LangCode } from "./lang";
export { useLang, useSetLang } from "./provider";
export type { Key } from "./en";

// the other languages load with the page: they are small, and a switch is then instant
import { bn } from "./bn";
import { zh } from "./zh";
import { ar } from "./ar";
import { ur } from "./ur";
import { it } from "./it";
import { de } from "./de";

const DICTS: Record<LangCode, Dict> = { en, bn, zh, ar, ur, it, de };

const fill = (text: string, vars?: Record<string, string | number>) =>
  vars ? text.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m)) : text;

/** Translation helpers for the current language. Missing words fall back to English. */
export function useT() {
  const lang = useLang();
  const dict = DICTS[lang];

  const t = useCallback((key: Key, vars?: Record<string, string | number>) => fill(dict[key] || en[key], vars), [dict]);

  /** Text with *starred* words turned into italics. */
  const rich = useCallback(
    (key: Key, em: (text: string, i: number) => ReactNode): ReactNode[] =>
      (dict[key] || en[key]).split("*").map((part, i) => (i % 2 === 1 ? em(part, i) : <Fragment key={i}>{part}</Fragment>)),
    [dict],
  );

  /** Text with {slots} replaced by page elements, such as a link. */
  const slots = useCallback(
    (key: Key, nodes: Record<string, ReactNode>): ReactNode[] =>
      (dict[key] || en[key]).split(/(\{\w+\})/).map((part, i) => {
        const m = /^\{(\w+)\}$/.exec(part);
        return m && m[1] in nodes ? <Fragment key={i}>{nodes[m[1]]}</Fragment> : <Fragment key={i}>{part}</Fragment>;
      }),
    [dict],
  );

  return { t, rich, slots, lang };
}

/** The translated name of a zone, from its id. */
export const zoneKey = (id: string): Key => `zn.${id}` as Key;
export const zoneChipKey = (id: string): Key => `zc.${id}` as Key;
