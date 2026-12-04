"use client";

import { useEffect, useState } from "react";
import { useT, type Key } from "@/lib/i18n";
import { DEPTH_STOPS, store } from "@/lib/store";

// Real landmarks on the way down. Each one shows briefly as you pass its depth.
const MILESTONES = [40, 214, 332, 1000, 2990, 3800, 6000, 8336, 10935] as const;

const fmt = new Intl.NumberFormat("en-US");

// the scroll position (0 to 5) at which a given depth is reached
function positionOf(depth: number): number {
  for (let i = 0; i < DEPTH_STOPS.length - 1; i++) {
    if (depth <= DEPTH_STOPS[i + 1]) return i + (depth - DEPTH_STOPS[i]) / (DEPTH_STOPS[i + 1] - DEPTH_STOPS[i]);
  }
  return DEPTH_STOPS.length - 1;
}

const SPOTS = MILESTONES.map((m) => positionOf(m));
const WINDOW = 0.07; // how far, in zone units, a caption stays on screen

/** A quiet caption near the bottom of the screen that names what lives at the depth you are passing. */
export default function Milestones() {
  const { t } = useT();
  const [active, setActive] = useState(-1);

  useEffect(() => {
    let raf = 0;
    let last = -2;
    const loop = () => {
      const t = store.current;
      let next = -1;
      for (let i = 0; i < SPOTS.length; i++) {
        if (Math.abs(t - SPOTS[i]) < WINDOW) {
          next = i;
          break;
        }
      }
      if (next !== last) {
        last = next;
        setActive(next);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  // keep the last text while it fades out
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (active >= 0) setShown(active);
  }, [active]);
  const depth = MILESTONES[shown];

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-x-0 bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-20 flex justify-center px-12 sm:px-24"
    >
      <p
        className={`glow-text max-w-md text-center transition-all duration-700 ease-out ${
          active >= 0 ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
        }`}
      >
        <span className="block font-display text-2xl leading-none tabular-nums sm:text-3xl">{fmt.format(depth)} m</span>
        <span className="mt-1.5 block font-mono text-[0.68rem] leading-snug tracking-wide sm:text-xs">{t(`ms.${depth}` as Key)}</span>
      </p>
    </div>
  );
}
