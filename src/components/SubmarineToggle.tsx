"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useT, type Key } from "@/lib/i18n";
import { getRide, getServerRide, setRide, subscribeSub, type Ride } from "@/lib/sub";
import { sonar } from "@/lib/sound";

// The submarine drawing did not look real enough, so it is left out of the menu for now.
// Set this to true to bring it back; the code for it is all still here.
const SUBMARINE_ENABLED = false;

const CHOICES: { ride: Exclude<Ride, "off">; label: Key }[] = [
  ...(SUBMARINE_ENABLED ? [{ ride: "sub" as const, label: "ride.sub" as Key }] : []),
  { ride: "male", label: "ride.male" },
  { ride: "female", label: "ride.female" },
];

const SEEN = "lamina-ride-seen";

/** Round button for the way of diving. Off: it opens a small menu. On: it leaves again. Until it is first used it pulses and says what it is. */
export default function SubmarineToggle({ className = "" }: { className?: string }) {
  const { t } = useT();
  const ride = useSyncExternalStore(subscribeSub, getRide, getServerRide);
  const on = ride !== "off";
  const [open, setOpen] = useState(false);
  const [fresh, setFresh] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  // new visitors get a pulse and a short label; once they have tried it, it stays calm
  useEffect(() => {
    let seen = false;
    try {
      seen = localStorage.getItem(SEEN) === "1";
    } catch {
      // storage can be blocked, then the nudge simply shows each visit
    }
    if (seen) return;
    setFresh(true);
    const id = window.setTimeout(() => setShowHint(true), 3500);
    return () => window.clearTimeout(id);
  }, []);
  const calm = () => {
    setFresh(false);
    setShowHint(false);
    try {
      localStorage.setItem(SEEN, "1");
    } catch {
      // not remembered, fine
    }
  };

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

  const label = !on ? t("ride.label") : ride === "sub" ? t("sub.off") : t("diver.off");
  const nudge = fresh && !on && !open;

  return (
    <div ref={box} className="relative">
      {nudge && <span aria-hidden className="attract-ring pointer-events-none absolute inset-0 rounded-full border border-aqua" />}
      <button
        ref={toggle}
        type="button"
        aria-label={label}
        aria-pressed={on}
        aria-haspopup={on ? undefined : "true"}
        aria-expanded={on ? undefined : open}
        onClick={() => {
          calm();
          sonar();
          if (on) {
            setRide("off");
            setOpen(false);
          } else setOpen((o) => !o);
        }}
        className={`${className} ${nudge ? "attract !border-aqua" : ""} ${on ? "!bg-white/30 !border-aqua shadow-[0_0_18px_rgba(111,227,212,0.8)]" : ""}`}
      >
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
          <rect x="3" y="6.5" width="14" height="7" rx="3.2" stroke="currentColor" strokeWidth="1.5" />
          <path d="M10 13.5v2.2M7.5 15.7h5M3 10H1.5M17 10h1.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="7" cy="10" r="1" fill="currentColor" />
          <circle cx="13" cy="10" r="1" fill="currentColor" />
        </svg>
      </button>

      {nudge && showHint && (
        <span className="glass pointer-events-none absolute end-full top-1/2 me-3 -translate-y-1/2 whitespace-nowrap px-3 py-1.5 text-xs text-white/95 !rounded-full">
          {t("ride.hint")}
        </span>
      )}

      {open && !on && (
        <ul aria-label={t("ride.label")} className="glass pointer-events-auto absolute end-full top-0 z-40 me-3 w-52 overflow-hidden p-1.5 !rounded-2xl text-sm">
          {CHOICES.map((c) => (
            <li key={c.ride}>
              <button
                type="button"
                onClick={() => {
                  setRide(c.ride);
                  setOpen(false);
                }}
                className="block w-full rounded-xl px-3 py-2.5 text-start text-pearl transition hover:bg-white/15"
              >
                {t(c.label)}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
