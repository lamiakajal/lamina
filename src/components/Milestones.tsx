"use client";

import { useEffect, useState } from "react";
import { DEPTH_STOPS, store } from "@/lib/store";

// Real landmarks on the way down. Each one shows briefly as you pass its depth.
const MILESTONES = [
  { depth: 40, text: "Recreational scuba divers stop at about this depth" },
  { depth: 214, text: "The deepest breath-hold dive ever recorded, on a single breath" },
  { depth: 332, text: "The deepest scuba dive on record, by Ahmed Gabr" },
  { depth: 1000, text: "Below here the sun's light is gone for good" },
  { depth: 2990, text: "Cuvier's beaked whales have been tracked down to here" },
  { depth: 3800, text: "The wreck of the Titanic lies on the seabed at about this depth" },
  { depth: 6000, text: "The hadal zone begins, named after Hades" },
  { depth: 8336, text: "The deepest a fish has ever been filmed, a snailfish" },
  { depth: 10935, text: "Challenger Deep, the lowest known point in the ocean" },
] as const;

const fmt = new Intl.NumberFormat("en-US");

// the scroll position (0 to 5) at which a given depth is reached
function positionOf(depth: number): number {
  for (let i = 0; i < DEPTH_STOPS.length - 1; i++) {
    if (depth <= DEPTH_STOPS[i + 1]) return i + (depth - DEPTH_STOPS[i]) / (DEPTH_STOPS[i + 1] - DEPTH_STOPS[i]);
  }
  return DEPTH_STOPS.length - 1;
}

const SPOTS = MILESTONES.map((m) => positionOf(m.depth));
const WINDOW = 0.07; // how far, in zone units, a caption stays on screen

/** A quiet caption near the bottom of the screen that names what lives at the depth you are passing. */
export default function Milestones() {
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
  const m = MILESTONES[shown];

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
        <span className="block font-display text-2xl leading-none tabular-nums sm:text-3xl">{fmt.format(m.depth)} m</span>
        <span className="mt-1.5 block font-mono text-[0.68rem] leading-snug tracking-wide sm:text-xs">{m.text}</span>
      </p>
    </div>
  );
}
