"use client";

import { useEffect, useRef, useState } from "react";
import { useT, type Key } from "@/lib/i18n";
import { POWER_MODES, setPowerMode, usePowerMode } from "@/lib/power";

const HINT_KEY = "lamina-power-hint";

/** A small button for choosing how hard the site works. It also offers the light mode when the page runs slowly. */
export default function PowerSwitcher() {
  const { t } = useT();
  const mode = usePowerMode();
  const [open, setOpen] = useState(false);
  const [hint, setHint] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const modeRef = useRef(mode);
  modeRef.current = mode;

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

  // Measure the frame rate for a while after the page settles. If it stays slow, offer the light mode once.
  useEffect(() => {
    let asked = false;
    try {
      asked = sessionStorage.getItem(HINT_KEY) === "1";
    } catch {}
    if (asked) return;

    let raf = 0;
    let startAt = 0;
    let last = 0;
    let slowWindows = 0;
    let windowStart = 0;
    let frames = 0;
    const settle = window.setTimeout(() => {
      startAt = performance.now();
      raf = requestAnimationFrame(tick);
    }, 7000);

    function tick(now: number) {
      if (document.hidden) {
        windowStart = 0;
        raf = requestAnimationFrame(tick);
        return;
      }
      if (!windowStart) {
        windowStart = now;
        frames = 0;
      }
      frames++;
      last = now;
      // one window is two seconds; under 24 frames a second counts as slow
      if (now - windowStart >= 2000) {
        const fps = (frames * 1000) / (now - windowStart);
        slowWindows = fps < 24 ? slowWindows + 1 : 0;
        windowStart = 0;
        if (slowWindows >= 3 && modeRef.current !== "light") {
          setHint(true);
          try {
            sessionStorage.setItem(HINT_KEY, "1");
          } catch {}
          return;
        }
      }
      // stop looking after half a minute of measuring
      if (now - startAt > 30000 || last - startAt < 0) return;
      raf = requestAnimationFrame(tick);
    }

    return () => {
      window.clearTimeout(settle);
      cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    if (!hint) return;
    const id = window.setTimeout(() => setHint(false), 10000);
    return () => window.clearTimeout(id);
  }, [hint]);

  return (
    <div ref={box} className="pointer-events-auto relative">
      <button
        ref={toggle}
        type="button"
        aria-label={t("power.label")}
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => {
          setHint(false);
          setOpen((o) => !o);
        }}
        className="glow-text grid h-9 w-9 place-items-center rounded-full border border-white/60 bg-white/10 backdrop-blur-sm transition hover:border-aqua hover:bg-white/20"
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
          <path d="M9 1.5 3.5 9H8l-1 5.5L12.5 7H8z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
        </svg>
      </button>

      {hint && !open && (
        <button
          type="button"
          onClick={() => {
            setPowerMode("light");
            setHint(false);
          }}
          className="glass absolute start-0 top-11 z-40 w-56 !rounded-2xl p-3 text-start text-xs leading-snug text-white"
        >
          {t("power.hint")}
        </button>
      )}

      {open && (
        <ul aria-label={t("power.label")} className="glass absolute start-0 top-11 z-40 w-64 overflow-hidden p-1.5 !rounded-2xl text-sm">
          {POWER_MODES.map((m) => (
            <li key={m}>
              <button
                type="button"
                aria-pressed={m === mode}
                onClick={() => {
                  setPowerMode(m);
                  setOpen(false);
                  toggle.current?.focus();
                }}
                className={`block w-full rounded-xl px-3 py-2.5 text-start transition hover:bg-white/15 ${m === mode ? "bg-white/15 text-aqua" : "text-pearl"}`}
              >
                <span className="block">{t(`power.${m}` as Key)}</span>
                <span className="block text-xs text-pearl/80">{t(`power.${m}.d` as Key)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
