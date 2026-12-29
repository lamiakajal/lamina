"use client";

import { useEffect, useRef, useState } from "react";
import { useLowPower } from "@/lib/power";
import { hasVideo } from "@/lib/media";
import { store } from "@/lib/store";

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const ramp = (t: number, from: number, to: number) => clamp01((t - from) / (to - from));

type Layer = {
  name: string;
  /** "normal" paints over the water colour, "screen" only adds light */
  blend: "normal" | "screen";
  /** how visible the loop is at a given depth, 0 to 1 (t is the zone number as you scroll) */
  opacity: (t: number, after: number) => number;
};

/**
 * Looping clean-water videos that sit behind the 3D animals and in front of the plain
 * water colour. Each one only renders if its file was added with `npm run media`, and
 * each one only plays while it is actually visible, to go easy on phones.
 * Later layers paint over earlier ones, so a layer only needs to fade in.
 */
const LAYERS: Layer[] = [
  // the sunlit surface at the very top, fading out as you dive
  { name: "hero-surface", blend: "normal", opacity: (t) => 1 - ramp(t, 0, 0.7) },
  // the sunlit zone: sun from below the surface, kelp, a sandy floor, a wreck, then the reef
  { name: "sun-rays", blend: "normal", opacity: (t) => 0.92 * ramp(t, 0.05, 0.25) * (1 - ramp(t, 0.4, 0.6)) },
  { name: "kelp-forest", blend: "normal", opacity: (t) => 0.95 * ramp(t, 0.35, 0.55) * (1 - ramp(t, 0.65, 0.8)) },
  { name: "sand-floor", blend: "normal", opacity: (t) => 0.92 * ramp(t, 0.6, 0.8) * (1 - ramp(t, 0.9, 1.05)) },
  { name: "shipwreck", blend: "normal", opacity: (t) => 0.95 * ramp(t, 0.85, 1.05) * (1 - ramp(t, 1.15, 1.3)) },
  { name: "reef", blend: "normal", opacity: (t) => 0.9 * ramp(t, 1.0, 1.2) * (1 - ramp(t, 1.35, 1.6)) },
  // slow light shafts through the upper water (skipped on phones: a blended full-screen video is costly)
  { name: "sunbeams", blend: "screen", opacity: (t) => 0.55 * ramp(t, 0.2, 0.8) * (1 - ramp(t, 1.2, 2.2)) },
  // twilight: blue water, open water with light far above, a rock arch, then a dark seamount slope
  { name: "water-twilight", blend: "normal", opacity: (t) => ramp(t, 0.9, 1.4) * (1 - ramp(t, 2.5, 2.6)) },
  { name: "open-water", blend: "normal", opacity: (t) => 0.8 * ramp(t, 1.35, 1.6) * (1 - ramp(t, 2.0, 2.3)) },
  { name: "twilight-arches", blend: "normal", opacity: (t) => 0.92 * ramp(t, 1.1, 1.45) * (1 - ramp(t, 1.65, 1.95)) },
  { name: "twilight-seamount", blend: "normal", opacity: (t) => 0.92 * ramp(t, 1.65, 1.95) * (1 - ramp(t, 2.15, 2.5)) },
  // midnight: near-black water with a rock wall and a few blue sparks
  { name: "water-midnight", blend: "normal", opacity: (t) => ramp(t, 1.9, 2.5) * (1 - ramp(t, 3.8, 3.9)) },
  { name: "midnight-wall", blend: "normal", opacity: (t) => 0.92 * ramp(t, 2.3, 2.7) * (1 - ramp(t, 3.0, 3.3)) },
  // the abyss: dark water, a glowing cave, then volcanic vents
  { name: "water-abyss", blend: "normal", opacity: (t) => ramp(t, 3.1, 3.8) * (1 - ramp(t, 4.6, 4.7)) },
  { name: "glow-cave", blend: "normal", opacity: (t) => 0.92 * ramp(t, 3.1, 3.45) * (1 - ramp(t, 3.6, 3.9)) },
  { name: "vent-field", blend: "normal", opacity: (t) => 0.9 * ramp(t, 3.7, 4.0) * (1 - ramp(t, 4.15, 4.55)) },
  // the trench: almost black water with a few drifting specks
  { name: "hadal-dark", blend: "normal", opacity: (t, after) => 0.95 * ramp(t, 4.2, 4.6) * (1 - after) },
  // optional: a sunken palace for the legends, shown at the bottom of the trench. Only used if the file exists.
  { name: "legend-palace", blend: "normal", opacity: (t) => 0.85 * ramp(t, 4.6, 4.95) },
  // below the dive (field guide to the end of the page): the same black water, a little denser
  { name: "finale-deep", blend: "normal", opacity: (_t, after) => 0.95 * after },
];

// the first few loops load straight away, the rest a little later (fewer on phones, to save data)
const FIRST = 4;
const FIRST_SMALL = 2;

export default function VideoLayers() {
  const refs = useRef<(HTMLVideoElement | null)[]>([]);
  const [allowed, setAllowed] = useState(false);
  const small = useLowPower(); // phones, weaker devices and the "light" choice get the smaller copies
  const first = small ? FIRST_SMALL : FIRST;

  // skip the heavy loops when someone has asked their browser to save data
  useEffect(() => {
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    setAllowed(!conn?.saveData);
  }, []);

  useEffect(() => {
    if (!allowed) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const playing: boolean[] = [];

    const low = small;
    const last: number[] = [];
    let raf = 0;
    let lastT = -1;
    let lastAfter = -1;
    let wasHidden = false;
    const loop = () => {
      const t = store.current;
      const hidden = document.hidden;
      // nothing to do while the page is not moving
      if (t === lastT && store.after === lastAfter && hidden === wasHidden) {
        raf = requestAnimationFrame(loop);
        return;
      }
      lastT = t;
      lastAfter = store.after;
      wasHidden = hidden;
      LAYERS.forEach((layer, i) => {
        const v = refs.current[i];
        if (!v) return;
        const skip = low && layer.blend === "screen";
        const o = skip ? 0 : layer.opacity(t, store.after);
        const shown = o > 0.01;
        // write to the page only when the value really changed
        const rounded = Math.round(o * 500) / 500;
        if (rounded !== last[i]) {
          last[i] = rounded;
          v.style.opacity = String(rounded);
          v.style.visibility = shown ? "visible" : "hidden";
        }
        // play only what can be seen, and nothing at all in a hidden tab
        const want = shown && !hidden && !media.matches;
        if (want !== playing[i]) {
          playing[i] = want;
          if (want) v.play().catch(() => {});
          else v.pause();
        }
      });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [allowed, small]);

  // with this many loops, fetch the deep ones one at a time once the page has settled
  useEffect(() => {
    if (!allowed) return;
    const timers: number[] = [];
    const warm = () => {
      refs.current.forEach((v, i) => {
        if (!v || i < first) return;
        timers.push(
          window.setTimeout(() => {
            v.preload = "auto";
            v.load();
          }, 1500 * (i - first + 1)),
        );
      });
    };
    if (document.readyState === "complete") timers.push(window.setTimeout(warm, 2500));
    else window.addEventListener("load", () => timers.push(window.setTimeout(warm, 2500)), { once: true });
    return () => timers.forEach(window.clearTimeout);
  }, [allowed, first]);

  if (!allowed) return null;

  const base = "pointer-events-none invisible fixed inset-0 z-[1] h-full w-full object-cover opacity-0";

  return (
    <>
      {LAYERS.map((layer, i) =>
        hasVideo(layer.name) ? (
          <video
            key={layer.name}
            ref={(el) => {
              refs.current[i] = el;
            }}
            src={small && layer.blend !== "screen" ? `/video/m/${layer.name}.mp4` : `/video/${layer.name}.mp4`}
            className={`${base} ${layer.blend === "screen" ? "mix-blend-screen" : ""}`}
            muted
            loop
            playsInline
            preload={i < first ? "auto" : "metadata"}
            aria-hidden
          />
        ) : null,
      )}
    </>
  );
}
