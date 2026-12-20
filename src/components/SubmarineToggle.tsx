"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useT, type Key } from "@/lib/i18n";
import { getRide, getServerRide, setRide, subscribeSub, type Ride } from "@/lib/sub";
import { sonar } from "@/lib/sound";

const CHOICES: { ride: Exclude<Ride, "off">; label: Key }[] = [
  { ride: "sub", label: "ride.sub" },
  { ride: "male", label: "ride.male" },
  { ride: "female", label: "ride.female" },
];

/** Round button for the way of diving. Off: it opens a small menu (submarine, diver man, diver woman). On: it leaves again. */
export default function SubmarineToggle({ className = "" }: { className?: string }) {
  const { t } = useT();
  const ride = useSyncExternalStore(subscribeSub, getRide, getServerRide);
  const on = ride !== "off";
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

  const label = !on ? t("ride.label") : ride === "sub" ? t("sub.off") : t("diver.off");

  return (
    <div ref={box} className="relative">
      <button
        ref={toggle}
        type="button"
        aria-label={label}
        aria-pressed={on}
        aria-haspopup={on ? undefined : "true"}
        aria-expanded={on ? undefined : open}
        onClick={() => {
          sonar();
          if (on) {
            setRide("off");
            setOpen(false);
          } else setOpen((o) => !o);
        }}
        className={`${className} ${on ? "!bg-white/30 !border-aqua shadow-[0_0_18px_rgba(111,227,212,0.8)]" : ""}`}
      >
        {ride === "male" || ride === "female" ? (
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
            <rect x="3" y="6.5" width="14" height="7" rx="3.2" stroke="currentColor" strokeWidth="1.5" />
            <path d="M10 13.5v2.2M7.5 15.7h5M3 10H1.5M17 10h1.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="7" cy="10" r="1" fill="currentColor" />
            <circle cx="13" cy="10" r="1" fill="currentColor" />
          </svg>
        ) : (
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
            <path
              d="M3 11.5c0-2.2 1.9-4 4.3-4h5.4c2.4 0 4.3 1.8 4.3 4s-1.9 4-4.3 4H7.3c-2.4 0-4.3-1.8-4.3-4Z"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <path d="M8 7.5V5h3.5v2.5M10.5 5V3.5h2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="9.9" cy="11.5" r="1.2" fill="currentColor" />
            <path d="M16.5 9.5 18 8.5v6l-1.5-1" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </button>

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
