// Which language the page is shown in. Kept in this browser; the first visit follows the browser's own language.
import { useSyncExternalStore } from "react";

export const LANGS = [
  { code: "en", native: "English", dir: "ltr" },
  { code: "bn", native: "বাংলা", dir: "ltr" },
  { code: "zh", native: "中文", dir: "ltr" },
  { code: "ar", native: "العربية", dir: "rtl" },
  { code: "ur", native: "اردو", dir: "rtl" },
  { code: "it", native: "Italiano", dir: "ltr" },
  { code: "de", native: "Deutsch", dir: "ltr" },
] as const;

export type LangCode = (typeof LANGS)[number]["code"];

const KEY = "lamina-lang";
const known = (c: string | null): c is LangCode => LANGS.some((l) => l.code === c);

let current: LangCode = "en";
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const saved = localStorage.getItem(KEY);
    if (known(saved)) {
      current = saved;
      return;
    }
  } catch {}
  const wanted = (navigator.language || "en").slice(0, 2).toLowerCase();
  if (known(wanted)) current = wanted;
}

export function setLang(code: LangCode) {
  load();
  current = code;
  try {
    localStorage.setItem(KEY, code);
  } catch {}
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  load();
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};
const getLang = (): LangCode => {
  load();
  return current;
};
const getServerLang = (): LangCode => "en";

export function useLang(): LangCode {
  return useSyncExternalStore(subscribe, getLang, getServerLang);
}
