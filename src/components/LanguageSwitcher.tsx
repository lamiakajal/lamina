"use client";

import { useEffect, useRef, useState } from "react";
import { LANGS, useSetLang, useT } from "@/lib/i18n";
import { pathFor } from "@/lib/i18n/lang";

/** A small globe button that opens the list of languages. */
export default function LanguageSwitcher() {
  const { t, lang } = useT();
  const setLang = useSetLang();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // opening the menu puts keyboard focus on the current language
  useEffect(() => {
    if (open) box.current?.querySelector<HTMLElement>("[aria-current='true']")?.focus();
  }, [open]);

  // arrow keys walk the list
  const onListKey = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    const items = Array.from(box.current?.querySelectorAll<HTMLElement>("ul a") ?? []);
    const i = items.indexOf(document.activeElement as HTMLElement);
    e.preventDefault();
    items[(i + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length]?.focus();
  };

  return (
    <div ref={box} className="pointer-events-auto relative">
      <button
        ref={toggle}
        type="button"
        aria-label={t("lang.label")}
        aria-haspopup="true"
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
          aria-label={t("lang.label")}
          onKeyDown={onListKey}
          className="glass absolute start-0 top-11 z-40 w-44 overflow-hidden p-1.5 !rounded-2xl text-sm"
        >
          {LANGS.map((l) => (
            <li key={l.code}>
              {/* real links, so each language address can also be found and opened on its own */}
              <a
                href={pathFor(l.code)}
                lang={l.code}
                hrefLang={l.code}
                aria-current={l.code === lang ? "true" : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  setLang(l.code);
                  setOpen(false);
                  toggle.current?.focus();
                }}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-start transition hover:bg-white/15 ${
                  l.code === lang ? "bg-white/15 text-aqua" : "text-pearl"
                }`}
              >
                <span>{l.native}</span>
                <span className="font-mono text-[0.6rem] uppercase text-pearl/80">{l.code}</span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
