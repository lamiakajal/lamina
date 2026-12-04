"use client";

import { useEffect, useRef, useState } from "react";
import { LANGS, setLang, useT } from "@/lib/i18n";

/** A small globe button that opens the list of languages. */
export default function LanguageSwitcher() {
  const { t, lang } = useT();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  // the page's language and reading direction follow the choice
  useEffect(() => {
    const current = LANGS.find((l) => l.code === lang) ?? LANGS[0];
    document.documentElement.lang = current.code;
    document.documentElement.dir = current.dir;
  }, [lang]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={box} className="pointer-events-auto relative">
      <button
        type="button"
        aria-label={t("lang.label")}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="glow-text flex h-9 items-center gap-1.5 rounded-full border border-white/60 bg-white/10 px-3 font-mono text-[0.68rem] uppercase tracking-[0.14em] backdrop-blur-sm transition hover:border-aqua hover:bg-white/20"
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
          <circle cx="8" cy="8" r="6.2" stroke="currentColor" strokeWidth="1.4" />
          <path d="M1.8 8h12.4M8 1.8c1.8 1.8 2.7 3.9 2.7 6.2S9.8 12.4 8 14.2C6.2 12.4 5.3 10.3 5.3 8S6.2 3.6 8 1.8Z" stroke="currentColor" strokeWidth="1.2" />
        </svg>
        {lang}
      </button>
      {open && (
        <ul
          role="listbox"
          aria-label={t("lang.label")}
          className="glass absolute start-0 top-11 z-40 w-44 overflow-hidden p-1.5 !rounded-2xl text-sm"
        >
          {LANGS.map((l) => (
            <li key={l.code} role="option" aria-selected={l.code === lang}>
              <button
                type="button"
                lang={l.code}
                onClick={() => {
                  setLang(l.code);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-start transition hover:bg-white/15 ${
                  l.code === lang ? "bg-white/15 text-aqua" : "text-pearl"
                }`}
              >
                <span>{l.native}</span>
                <span className="font-mono text-[0.6rem] uppercase text-pearl/60">{l.code}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
