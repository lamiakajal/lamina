"use client";

import { useEffect, useRef, useState } from "react";
import { useT, zoneKey } from "@/lib/i18n";
import { DEPTH_STOPS, store, zoneIndexAt } from "@/lib/store";
import { ZONES } from "@/lib/zones";

const fmt = new Intl.NumberFormat("en-US");
const SHOW_MS = 2400;

/** When the dive crosses into a new layer, its name and depth range rise gently in the middle of the screen and fade away. */
export default function ZoneBanner() {
  const { t } = useT();
  const [zone, setZone] = useState<number | null>(null);
  const [key, setKey] = useState(0);
  const timer = useRef(0);

  useEffect(() => {
    let raf = 0;
    let last = -1;
    const loop = () => {
      const i = zoneIndexAt(store.current);
      // the first reading is the layer the page starts in, which is not an arrival
      if (last === -1) last = i;
      else if (i !== last) {
        last = i;
        setZone(i);
        setKey((k) => k + 1);
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setZone(null), SHOW_MS);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(timer.current);
    };
  }, []);

  if (zone === null) return null;
  const z = ZONES[zone];
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[19] grid place-items-center px-6">
      <div key={key} className="zone-banner text-center">
        <p className="eyebrow text-[0.7rem] text-aqua">{t("zone.label", { n: zone + 1 })}</p>
        <p className="glow-text mt-3 font-display text-[clamp(2.6rem,9vw,6rem)] leading-none">{t(zoneKey(z.id))}</p>
        <p className="mt-4 font-mono text-xs tracking-[0.18em] text-white/90" dir="ltr">
          {fmt.format(DEPTH_STOPS[zone])} – {fmt.format(DEPTH_STOPS[zone + 1])} m
        </p>
      </div>
    </div>
  );
}
