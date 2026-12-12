"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useT } from "@/lib/i18n";
import { getServerSnapshot, getSnapshot, initSound, setVolume, subscribe, unlock } from "@/lib/sound";

/** A small button that opens a volume slider. The level is remembered. */
export default function VolumeControl({ className = "" }: { className?: string }) {
  const { t } = useT();
  const { volume } = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    initSound();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const pct = Math.round(volume * 100);

  return (
    <div ref={box} className="relative">
      {open && (
        <div className="glass pointer-events-auto absolute right-full top-1/2 mr-3 flex w-52 -translate-y-1/2 items-center gap-3 !rounded-full px-4 py-2.5">
          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={pct}
            aria-label={t("sound.volume")}
            onChange={(e) => {
              unlock();
              setVolume(Number(e.target.value) / 100);
            }}
            className="h-1.5 min-w-0 flex-1 cursor-pointer accent-[#6fe3d4]"
          />
          <span className="w-9 text-end font-mono text-[0.68rem] tabular-nums text-white" aria-hidden>
            {pct}%
          </span>
        </div>
      )}
      <button
        ref={button}
        type="button"
        aria-label={t("sound.volume")}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={className}
      >
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
          <path d="M3 5.5h12M3 9h12M3 12.5h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="6.5" cy="5.5" r="1.8" fill="currentColor" />
          <circle cx="11.5" cy="9" r="1.8" fill="currentColor" />
          <circle cx="7.5" cy="12.5" r="1.8" fill="currentColor" />
        </svg>
      </button>
    </div>
  );
}
