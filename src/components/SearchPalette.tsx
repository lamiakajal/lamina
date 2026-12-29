"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { useT, zoneKey } from "@/lib/i18n";
import { searchSpecies } from "@/lib/search";
import { OPEN_SEARCH } from "@/lib/searchEvent";
import { SPECIES_PAGES, speciesPath } from "@/lib/speciesPages";
import { ZONES } from "@/lib/zones";

const typing = (el: EventTarget | null) => {
  const n = el as HTMLElement | null;
  return !!n && (n.tagName === "INPUT" || n.tagName === "TEXTAREA" || n.tagName === "SELECT" || n.isContentEditable);
};

/** Press / or Ctrl+K (Cmd+K) anywhere: find an animal by name, or jump to a layer. */
export default function SearchPalette() {
  const { t, lang } = useT();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const listId = useId();

  const close = useCallback(() => {
    setOpen(false);
    setQ("");
    setActive(0);
    opener.current?.focus?.();
  }, []);

  useEffect(() => {
    const show = () => {
      opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      setOpen(true);
    };
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === "k" || e.key === "K") && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        show();
      } else if (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey && !typing(e.target)) {
        e.preventDefault();
        show();
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_SEARCH, show);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_SEARCH, show);
    };
  }, []);

  useEffect(() => {
    if (open) input.current?.focus();
  }, [open]);

  const hits = useMemo(() => searchSpecies(lang, q), [lang, q]);
  const zones = useMemo(() => ZONES.map((z, i) => ({ i, id: z.id })), []);
  // what the arrow keys walk through: the animals found, or the layers when nothing is typed
  const rows = q.trim() ? hits.map((h) => speciesPath(lang, h.slug)) : zones.map((z) => `#zone-${z.i}`);

  const go = (href: string) => {
    setOpen(false);
    setQ("");
    if (href.startsWith("#")) {
      document.getElementById(href.slice(1))?.scrollIntoView({ behavior: "smooth" });
    } else {
      window.location.assign(href);
    }
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      close();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => (rows.length ? (a + 1) % rows.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => (rows.length ? (a - 1 + rows.length) % rows.length : 0));
    } else if (e.key === "Enter" && rows[active]) {
      e.preventDefault();
      go(rows[active]);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[130] flex items-start justify-center px-4 pt-[12vh]" onKeyDown={onKeyDown}>
      <button type="button" aria-label={t("search.close")} tabIndex={-1} className="absolute inset-0 cursor-default bg-ink/70 backdrop-blur-sm" onClick={close} />
      <div role="dialog" aria-modal="true" aria-label={t("search.label")} className="search-pop glass relative w-full max-w-xl overflow-hidden">
        <input
          ref={input}
          type="text"
          role="combobox"
          aria-expanded="true"
          aria-controls={listId}
          aria-activedescendant={rows[active] ? `${listId}-${active}` : undefined}
          autoComplete="off"
          spellCheck={false}
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setActive(0);
          }}
          placeholder={t("search.placeholder")}
          aria-label={t("search.label")}
          className="w-full border-b border-pearl/15 bg-transparent px-5 py-4 text-base text-pearl placeholder:text-pearl/60 focus:outline-none"
        />
        <div className="max-h-[50vh] overflow-y-auto p-2">
          {q.trim() ? (
            hits.length ? (
              <>
                <p className="sr-only" role="status">
                  {t("search.count", { n: hits.length })}
                </p>
                <ul id={listId} role="listbox" aria-label={t("search.label")}>
                  {hits.map((h, i) => (
                    <li key={h.slug} id={`${listId}-${i}`} role="option" aria-selected={i === active}>
                      <a
                        href={speciesPath(lang, h.slug)}
                        tabIndex={-1}
                        onMouseMove={() => setActive(i)}
                        className={`flex items-baseline justify-between gap-4 rounded-lg px-3 py-3 ${i === active ? "bg-aqua/15 text-aqua" : "text-pearl"}`}
                      >
                        <span>
                          {h.name} <span className="text-sm italic text-pearl/70">{h.latin}</span>
                        </span>
                        <span className="eyebrow shrink-0 text-[0.6rem] text-pearl/70">{t(zoneKey(h.zoneId))}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <p role="status" className="px-3 py-6 text-center text-sm text-pearl/80">
                {t("search.none", { q: q.trim() })}
              </p>
            )
          ) : (
            <>
              <button
                type="button"
                onClick={() => go(speciesPath(lang, SPECIES_PAGES[Math.floor(Math.random() * SPECIES_PAGES.length)].slug))}
                className="mb-1 w-full rounded-lg px-3 py-3 text-start text-pearl hover:bg-aqua/15 hover:text-aqua"
              >
                {t("search.random")}
              </button>
              <p className="eyebrow px-3 pb-1 pt-2 text-[0.6rem] text-brass">{t("search.zones")}</p>
              <ul id={listId} role="listbox" aria-label={t("search.zones")}>
                {zones.map((z, i) => (
                  <li key={z.id} id={`${listId}-${i}`} role="option" aria-selected={i === active}>
                    <a
                      href={`#zone-${z.i}`}
                      tabIndex={-1}
                      onClick={(e) => {
                        e.preventDefault();
                        go(`#zone-${z.i}`);
                      }}
                      onMouseMove={() => setActive(i)}
                      className={`flex items-baseline gap-4 rounded-lg px-3 py-3 ${i === active ? "bg-aqua/15 text-aqua" : "text-pearl"}`}
                    >
                      <span className="font-mono text-xs text-brass">0{z.i + 1}</span>
                      {t(zoneKey(z.id))}
                    </a>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
        <p className="hidden border-t border-pearl/10 px-5 py-2.5 text-[0.7rem] text-pearl/70 sm:block">{t("search.hint")}</p>
      </div>
    </div>
  );
}
