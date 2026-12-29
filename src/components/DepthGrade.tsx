"use client";

import { useEffect, useRef } from "react";
import { useLowPower } from "@/lib/power";
import { depthAt, store } from "@/lib/store";

/**
 * Two soft layers over the water that follow the depth: slanting shafts of sunlight that fade out by about
 * 800 m, and a vignette that closes in the deeper you go, so the sea feels heavier and darker towards the bottom.
 * Only two opacity values change, so it costs almost nothing.
 */
export default function DepthGrade() {
  const low = useLowPower();
  const rays = useRef<HTMLDivElement>(null);
  const vignette = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    let lastR = -1;
    let lastV = -1;
    const loop = () => {
      const d = depthAt(store.current);
      const r = Math.max(0, 1 - d / 800) * 0.55;
      const v = Math.min(1, d / 6000) * 0.7;
      if (Math.abs(r - lastR) > 0.004 && rays.current) {
        rays.current.style.opacity = r.toFixed(3);
        lastR = r;
      }
      if (Math.abs(v - lastV) > 0.004 && vignette.current) {
        vignette.current.style.opacity = v.toFixed(3);
        lastV = v;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[3]">
      {!low && (
        <div
          ref={rays}
          className="depth-rays absolute -inset-x-1/4 -top-[10%] h-[85%]"
          style={{
            opacity: 0.55,
            background:
              "repeating-linear-gradient(104deg, rgba(190,247,239,0) 0px, rgba(190,247,239,0.13) 38px, rgba(190,247,239,0) 96px, rgba(190,247,239,0) 190px)",
            maskImage: "linear-gradient(to bottom, #000 0%, transparent 100%)",
            WebkitMaskImage: "linear-gradient(to bottom, #000 0%, transparent 100%)",
          }}
        />
      )}
      <div
        ref={vignette}
        className="absolute inset-0"
        style={{ opacity: 0, background: "radial-gradient(ellipse at 50% 45%, rgba(1,6,10,0) 38%, rgba(1,6,10,0.85) 100%)" }}
      />
    </div>
  );
}
