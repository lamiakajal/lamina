"use client";

import { useEffect, useRef, useState } from "react";
import { useT, zoneKey } from "@/lib/i18n";
import { wavePath } from "@/lib/wave";
import { rise, whoosh } from "@/lib/sound";
import { LaminaMark } from "./LaminaLogo";
import SoundToggle from "./SoundToggle";

const RISE_MS = 2800; // the water takes this long to reach the top, whatever the page is doing
const HOLD = 88; // it waits here if the page is not ready yet
const FINISH_MS = 900;
const SLIT_MS = 1150;
const FINAL_DEPTH = 11000;
const fmt = new Intl.NumberFormat("en-US");

const W = 1200;
const H = 40;
const crest = `${wavePath(W, 20, 8, 300)} L${W} ${H} L0 ${H} Z`;
const crestBack = `${wavePath(W, 20, 10, 190)} L${W} ${H} L0 ${H} Z`;

// which layer of the ocean the counter has reached
const LAYERS: [number, string][] = [
  [0, "sunlight"],
  [200, "twilight"],
  [1000, "midnight"],
  [4000, "abyss"],
  [6000, "hadal"],
];

// fixed numbers, so the server and the browser draw the same bubbles
const BUBBLES = Array.from({ length: 16 }, (_, i) => ({
  left: `${(i * 37 + 8) % 96}%`,
  size: 6 + ((i * 7) % 5) * 4,
  dur: 5 + ((i * 3) % 6),
  delay: -((i * 1.7) % 7),
  dx: ((i % 2 ? 1 : -1) * (10 + ((i * 11) % 30))),
}));

const easeOut = (p: number) => 1 - Math.pow(1 - p, 3);
const easeInOut = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
// where the water sits for a given amount shown: starts below the screen, ends above it
const lift = (shown: number) => `translate3d(0, ${(100 - shown) * 1.2 - 12}%, 0)`;
const frames = (fn: (p: number) => number, from: number, to: number, n = 48): Keyframe[] =>
  Array.from({ length: n + 1 }, (_, i) => ({ transform: lift(from + (to - from) * fn(i / n)) }));

/**
 * Full-screen loader. The water rises on the compositor (so it stays smooth while the
 * page is busy loading), the counter dives from 0 to 11,000 m, and when the water has
 * filled the screen it closes to a single line at the middle, opening up the site.
 */
export default function Preloader() {
  const { t } = useT();
  // the counter loop reads the wording from here so a language change shows at once
  const say = useRef(t);
  say.current = t;
  const rootRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const depthRef = useRef<HTMLSpanElement>(null);
  const layerRef = useRef<HTMLParagraphElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const riseMs = reduced ? 300 : RISE_MS;
    const root = document.documentElement;
    root.style.overflow = "hidden";
    window.scrollTo(0, 0);

    const fill = fillRef.current!;
    const el = rootRef.current!;
    let pageReady = document.readyState === "complete";
    let fontsReady = false;
    const onLoad = () => {
      pageReady = true;
    };
    if (!pageReady) window.addEventListener("load", onLoad);
    document.fonts?.ready.then(() => (fontsReady = true)).catch(() => (fontsReady = true));
    if (!document.fonts) fontsReady = true;
    const failSafe = window.setTimeout(() => {
      pageReady = true;
      fontsReady = true;
    }, 7000);

    // phase 1: rise to the holding level. Runs off the main thread, so it never stutters.
    const first = fill.animate(frames(easeOut, 0, HOLD), { duration: riseMs, fill: "forwards", easing: "linear" });
    let second: Animation | null = null;
    let exit: Animation | null = null;
    let raf = 0;
    let leaving = false;
    if (!reduced) {
      rise(riseMs / 1000);
    }

    const shownNow = () => {
      if (second) {
        const p = Math.min(1, Number(second.currentTime ?? 0) / FINISH_MS);
        return HOLD + (100 - HOLD) * easeInOut(p);
      }
      const p = Math.min(1, Number(first.currentTime ?? 0) / riseMs);
      return HOLD * easeOut(p);
    };

    const paint = () => {
      const shown = shownNow();
      const depth = Math.round((shown / 100) * FINAL_DEPTH);
      if (depthRef.current) depthRef.current.textContent = fmt.format(depth);
      if (barRef.current) barRef.current.style.transform = `scaleX(${shown / 100})`;
      if (layerRef.current) {
        const name = say.current(zoneKey([...LAYERS].reverse().find(([from]) => depth >= from)![1]));
        if (layerRef.current.textContent !== name) layerRef.current.textContent = name;
      }

      const riseDone = first.playState === "finished";
      if (riseDone && !second && pageReady && fontsReady) {
        // phase 2: the last stretch, so the water covers every pixel
        second = fill.animate(frames(easeInOut, HOLD, 100, 24), {
          duration: reduced ? 200 : FINISH_MS,
          fill: "forwards",
          easing: "linear",
        });
        second.finished
          .then(() => {
            if (leaving) return;
            leaving = true;
            root.style.overflow = "";
            if (!reduced) whoosh();
            contentRef.current?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 380, fill: "forwards", easing: "ease-in" });
            lineRef.current?.animate(
              [
                { opacity: 0, transform: "scaleX(0.05)" },
                { opacity: 1, transform: "scaleX(1)", offset: 0.55 },
                { opacity: 0, transform: "scaleX(1)" },
              ],
              { duration: reduced ? 200 : SLIT_MS, fill: "forwards", easing: "ease-out" },
            );
            // the screen closes toward the middle line and the site shows from the top and bottom edges
            exit = el.animate(
              [{ clipPath: "inset(0% 0 0% 0)" }, { clipPath: "inset(50% 0 50% 0)" }],
              { duration: reduced ? 200 : SLIT_MS, fill: "forwards", easing: "cubic-bezier(0.76, 0, 0.24, 1)" },
            );
            exit.finished.then(() => setGone(true)).catch(() => setGone(true));
          })
          .catch(() => {});
      }
      if (!leaving) raf = requestAnimationFrame(paint);
    };
    raf = requestAnimationFrame(paint);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(failSafe);
      window.removeEventListener("load", onLoad);
      first.cancel();
      second?.cancel();
      exit?.cancel();
      root.style.overflow = "";
    };
  }, []);

  if (gone) return null;

  return (
    <div
      ref={rootRef}
      role="status"
      aria-label={t("load.aria")}
      className="preloader fixed inset-0 z-[100] overflow-hidden bg-ink [clip-path:inset(0%_0_0%_0)]"
    >
      {/* rising water */}
      <div ref={fillRef} aria-hidden className="absolute inset-x-0 bottom-0 top-0 translate-y-[108%] will-change-transform">
        <svg
          className="wave-drift absolute -top-[52px] left-0 h-[54px] w-[200%] text-[#1aa7c4]/45"
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="none"
          style={{ "--wave-speed": "9s", animationDirection: "reverse" } as React.CSSProperties}
        >
          <path d={crestBack} fill="currentColor" />
        </svg>
        <svg
          className="wave-drift absolute -top-[39px] left-0 h-[40px] w-[200%] text-[#1190ad]"
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="none"
          style={{ "--wave-speed": "5s" } as React.CSSProperties}
        >
          <path d={crest} fill="currentColor" />
        </svg>
        <div className="h-full bg-gradient-to-b from-[#1190ad] via-[#0a4a68] to-[#03121e]" />
        <div className="absolute inset-x-0 top-0 h-2/3 bg-[radial-gradient(60%_80%_at_50%_0%,rgb(180_240_250/0.28),transparent_70%)]" />
        {BUBBLES.map((b, i) => (
          <span
            key={i}
            className="bubble"
            style={{ left: b.left, width: b.size, height: b.size, "--dur": `${b.dur}s`, "--delay": `${b.delay}s`, "--dx": `${b.dx}px` } as React.CSSProperties}
          />
        ))}
      </div>

      {/* the line the screen closes onto */}
      <div
        ref={lineRef}
        aria-hidden
        className="absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 bg-gradient-to-r from-transparent via-white to-transparent opacity-0 shadow-[0_0_24px_6px_rgba(111,227,212,0.8)]"
      />

      <div ref={contentRef} className="relative flex h-full flex-col items-center justify-center gap-8 px-6 text-center">
        <div className="glow-text flex flex-col items-center gap-3">
          <LaminaMark size={64} />
          <span className="font-display text-3xl tracking-[0.3em] sm:text-4xl">LAMINA</span>
        </div>
        <div>
          <p className="font-display text-7xl leading-none tabular-nums text-shadow sm:text-8xl">
            <span ref={depthRef}>0</span>
            <span className="ml-2 text-3xl text-pearl sm:text-4xl">m</span>
          </p>
          <p ref={layerRef} className="eyebrow text-shadow mt-5 text-[0.72rem] text-white">{t("zn.sunlight")}</p>
          <div className="mx-auto mt-6 h-[2px] w-48 overflow-hidden rounded-full bg-white/30 sm:w-64">
            <div ref={barRef} className="h-full origin-left scale-x-0 bg-gradient-to-r from-aqua to-white shadow-[0_0_10px_rgba(111,227,212,0.9)]" />
          </div>
        </div>
        <p className="eyebrow text-shadow absolute bottom-8 text-[0.62rem] text-white">{t("load.tag")}</p>
        <div className="absolute right-4 top-4 sm:right-6 sm:top-6">
          <SoundToggle
            hint={false}
            className="grid h-10 w-10 place-items-center rounded-full border border-white/60 bg-white/10 text-white backdrop-blur-sm transition hover:scale-110 hover:border-aqua hover:shadow-[0_0_18px_rgba(111,227,212,0.7)]"
          />
        </div>
      </div>
    </div>
  );
}
