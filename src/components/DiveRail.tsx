"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useT } from "@/lib/i18n";
import { sonar } from "@/lib/sound";
import { getServerTour, getTour, setTour, subscribeTour } from "@/lib/tour";
import SoundToggle from "./SoundToggle";
import SubmarineToggle from "./SubmarineToggle";
import VolumeControl from "./VolumeControl";

/**
 * Our own scroll bar down the right edge: a glowing bead that rides a thin line as you
 * dive. Drag or tap the line to jump, tap the arrow to surface, and press the play
 * button to drift slowly down the page by itself (any touch, wheel or key stops it).
 */
export default function DiveRail() {
  const { t } = useT();
  const trackRef = useRef<HTMLDivElement>(null);
  const beadRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const drift = useRef(false);
  const [drifting, setDrifting] = useState(false);
  const touring = useSyncExternalStore(subscribeTour, getTour, getServerTour);
  // the guided dive and the slow drift never run together
  useEffect(() => {
    if (touring) setDrifting(false);
  }, [touring]);
  const [away, setAway] = useState(false);
  const [invite, setInvite] = useState(true); // the play button calls for attention until it is used

  const max = () => Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const jump = (top: number) => window.scrollTo({ top, behavior: "instant" as ScrollBehavior });

  // keep the bead in step with the page
  useEffect(() => {
    const paint = () => {
      const p = Math.min(1, Math.max(0, window.scrollY / max()));
      if (beadRef.current) beadRef.current.style.top = `${p * 100}%`;
      trackRef.current?.setAttribute("aria-valuenow", String(Math.round(p * 100)));
      if (fillRef.current) fillRef.current.style.transform = `scaleY(${p})`;
      setAway(window.scrollY > window.innerHeight * 0.5);
      if (window.scrollY > window.innerHeight * 2.5) setInvite(false);
    };
    paint();
    window.addEventListener("scroll", paint, { passive: true });
    window.addEventListener("resize", paint);
    return () => {
      window.removeEventListener("scroll", paint);
      window.removeEventListener("resize", paint);
    };
  }, []);

  // slow automatic descent
  useEffect(() => {
    if (!drifting) return;
    drift.current = true;
    let raf = 0;
    let last = performance.now();
    let pos = window.scrollY;
    const stop = () => {
      drift.current = false;
      setDrifting(false);
    };
    const step = (now: number) => {
      if (!drift.current) return;
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      // if something else moved the page, follow it rather than fight it
      if (Math.abs(window.scrollY - pos) > 3) pos = window.scrollY;
      pos = Math.min(max(), pos + 75 * dt);
      jump(pos);
      if (pos >= max() - 1) return stop();
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    window.addEventListener("wheel", stop, { passive: true });
    window.addEventListener("touchstart", stop, { passive: true });
    window.addEventListener("keydown", stop);
    return () => {
      cancelAnimationFrame(raf);
      drift.current = false;
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchstart", stop);
      window.removeEventListener("keydown", stop);
    };
  }, [drifting]);

  const seek = (clientY: number) => {
    const r = trackRef.current?.getBoundingClientRect();
    if (!r) return;
    jump(Math.min(1, Math.max(0, (clientY - r.top) / r.height)) * max());
  };

  const btn =
    "pointer-events-auto grid h-9 w-9 place-items-center rounded-full border border-white/60 bg-white/10 text-white backdrop-blur-sm transition duration-300 hover:scale-110 hover:border-aqua hover:bg-white/20 hover:shadow-[0_0_18px_rgba(111,227,212,0.7)] active:scale-95";

  return (
    <div className="pointer-events-none fixed bottom-0 right-2 top-0 z-30 flex flex-col items-center justify-center gap-3 sm:right-4">
      <button
        type="button"
        aria-label={t("rail.top")}
        onClick={() => {
          setDrifting(false);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        className={`${btn} glow-text ${away ? "opacity-100" : "pointer-events-none opacity-0"}`}
        tabIndex={away ? 0 : -1}
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
          <path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      <div
        ref={trackRef}
        role="scrollbar"
        aria-orientation="vertical"
        aria-label={t("rail.position")}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={0}
        aria-controls="top"
        tabIndex={0}
        onKeyDown={(e) => {
          // the same keys a native scroll bar answers to
          const page = window.innerHeight * 0.9;
          const line = window.innerHeight * 0.15;
          const to: Record<string, number> = {
            ArrowDown: window.scrollY + line,
            ArrowUp: window.scrollY - line,
            PageDown: window.scrollY + page,
            PageUp: window.scrollY - page,
            Home: 0,
            End: max(),
          };
          if (!(e.key in to)) return;
          e.preventDefault();
          setDrifting(false);
          jump(Math.min(max(), Math.max(0, to[e.key])));
        }}
        className="group pointer-events-auto relative h-[38vh] w-6 cursor-pointer touch-none"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          setDrifting(false);
          setTour(false);
          seek(e.clientY);
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) seek(e.clientY);
        }}
      >
        <div className="absolute inset-y-0 left-1/2 w-[3px] -translate-x-1/2 overflow-hidden rounded-full bg-white/30 shadow-[0_0_8px_rgba(255,255,255,0.35)]">
          <div
            ref={fillRef}
            className="h-full origin-top scale-y-0 bg-gradient-to-b from-white via-aqua to-[#2b7fb0]"
          />
        </div>
        <div
          ref={beadRef}
          className="absolute left-1/2 top-0 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_0_3px_rgba(111,227,212,0.45),0_0_16px_4px_rgba(111,227,212,0.75)] transition-transform duration-200 group-hover:scale-125"
        />
      </div>

      <div className="relative">
        {invite && !drifting && (
          <span
            aria-hidden
            className="glow-text pointer-events-none absolute right-full top-1/2 mr-3 hidden -translate-y-1/2 whitespace-nowrap rounded-full border border-white/50 bg-white/10 px-3 py-1.5 font-mono text-[0.68rem] uppercase tracking-[0.18em] backdrop-blur-sm sm:block"
          >
            {t("rail.invite")}
          </span>
        )}
        <button
          type="button"
          aria-label={drifting ? t("rail.stop") : t("rail.drift")}
          aria-pressed={drifting}
          onClick={() => {
            setInvite(false);
            sonar();
            setTour(false);
            setDrifting((d) => !d);
          }}
          className={`${btn} relative !h-11 !w-11 border-aqua bg-gradient-to-b from-aqua/40 to-[#2b7fb0]/40 shadow-[0_0_16px_rgba(111,227,212,0.65)] ${
            invite && !drifting ? "dive-invite" : ""
          } ${drifting ? "!bg-white/30 shadow-[0_0_22px_rgba(111,227,212,0.9)]" : ""}`}
        >
          {drifting ? (
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
              <rect x="2.5" y="2" width="3" height="10" rx="1" fill="currentColor" />
              <rect x="8.5" y="2" width="3" height="10" rx="1" fill="currentColor" />
            </svg>
          ) : (
            <svg className="animate-bob" width="18" height="18" viewBox="0 0 16 16" fill="none" aria-hidden>
              <path d="M8 3v10M3.5 8.5 8 13l4.5-4.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </button>
      </div>

      <SubmarineToggle className={`${btn} glow-text`} />
      <VolumeControl className={`${btn} glow-text`} />
      <SoundToggle className={`${btn} glow-text`} />
    </div>
  );
}
