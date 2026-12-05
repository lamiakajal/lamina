"use client";

// Holds the page's language. The address decides it (/bn, /de ...), so the server can render the right words
// from the start. Picking another language swaps the words and the address without reloading the scene.
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { DEFAULT_LANG, LANGS, isLang, pathFor, type LangCode } from "./lang";

const KEY = "lamina-lang";

type Ctx = { lang: LangCode; setLang: (code: LangCode) => void };
const LangContext = createContext<Ctx>({ lang: DEFAULT_LANG, setLang: () => {} });

export function LangProvider({ initial, children }: { initial: LangCode; children: ReactNode }) {
  const [lang, setLangState] = useState<LangCode>(initial);

  const setLang = useCallback((code: LangCode) => {
    setLangState(code);
    try {
      localStorage.setItem(KEY, code);
    } catch {}
    // keep the address in step, without a navigation (the 3D scene stays alive)
    try {
      const url = pathFor(code) + window.location.search + window.location.hash;
      window.history.replaceState(window.history.state, "", url);
    } catch {}
  }, []);

  // On the bare root address only: a returning visitor gets their last choice, a new one gets the browser's language.
  useEffect(() => {
    if (initial !== DEFAULT_LANG || window.location.pathname !== "/") return;
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(KEY);
    } catch {}
    const wanted = isLang(saved) ? saved : (navigator.language || "en").slice(0, 2).toLowerCase();
    if (isLang(wanted) && wanted !== DEFAULT_LANG) setLang(wanted);
  }, [initial, setLang]);

  // the document's language and reading direction follow the choice
  useEffect(() => {
    const current = LANGS.find((l) => l.code === lang) ?? LANGS[0];
    document.documentElement.lang = current.code;
    document.documentElement.dir = current.dir;
  }, [lang]);

  const value = useMemo(() => ({ lang, setLang }), [lang, setLang]);
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export const useLang = (): LangCode => useContext(LangContext).lang;
export const useSetLang = () => useContext(LangContext).setLang;
