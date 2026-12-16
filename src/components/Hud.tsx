"use client";

import { useEffect, useRef, useState } from "react";
import { useT, zoneKey } from "@/lib/i18n";
import LaminaLogo from "./LaminaLogo";
import LanguageSwitcher from "./LanguageSwitcher";
import PowerSwitcher from "./PowerSwitcher";
import { depthAt, pressureAt, store, zoneIndexAt } from "@/lib/store";
import { wavePath } from "@/lib/wave";
import { ZONES } from "@/lib/zones";

const fmt = new Intl.NumberFormat("en-US");

/** Fixed overlay: brand, live depth and pressure, current zone. */
export default function Hud() {
  const { t } = useT();
  const depthRef = useRef<HTMLSpanElement>(null);
  const pressureRef = useRef<HTMLSpanElement>(null);
  const waveRef = useRef<HTMLDivElement>(null);
  const [zone, setZone] = useState(0);

  useEffect(() => {
    let raf = 0;
    let last = -1;
    const loop = () => {
      const t = store.current;
      const depth = depthAt(t);
      // write straight to the DOM, a React render every frame would be wasteful
      if (depthRef.current) depthRef.current.textContent = fmt.format(Math.round(depth));
      if (pressureRef.current) pressureRef.current.textContent = fmt.format(Math.round(pressureAt(depth)));
      // the small wave on the meter flattens as the water goes still
      if (waveRef.current) waveRef.current.style.transform = `scaleY(${Math.max(0.08, 1 - t / 3.2)})`;
      const z = zoneIndexAt(t);
      if (z !== last) {
        last = z;
        setZone(z);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-20 flex items-start justify-between px-4 pb-4 pt-[max(1rem,env(safe-area-inset-top))] glow-text sm:p-6">
      <div className="flex items-center gap-3">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: store.reduced ? "auto" : "smooth" });
          }}
          className="pointer-events-auto px-1 py-1 transition hover:scale-105"
          aria-label={t("hud.home")}
        >
          <LaminaLogo size={26} className="glow-text sm:[&_svg]:h-[30px] sm:[&_svg]:w-[30px]" />
        </a>
        <LanguageSwitcher />
        <PowerSwitcher />
      </div>

      {/* screen readers hear the layer change, not the depth counter */}
      <p className="sr-only" aria-live="polite">
        {zone > 0 || store.current > 0.2 ? t("a11y.zoneNow", { name: t(zoneKey(ZONES[zone].id)) }) : ""}
      </p>

      <div className="text-end" aria-live="off">
        <p className="eyebrow text-white">{t("hud.depth")}</p>
        <p className="font-display text-4xl leading-none tabular-nums sm:text-5xl">
          <span ref={depthRef}>0</span>
          <span className="ms-1 text-base text-white">m</span>
        </p>
        <div ref={waveRef} aria-hidden className="mt-2 ms-auto h-3 w-28 origin-center overflow-hidden text-aqua">
          <svg
            className="wave-drift h-full w-[200%]"
            viewBox="0 0 400 12"
            preserveAspectRatio="none"
            style={{ "--wave-speed": "6s" } as React.CSSProperties}
          >
            <path d={wavePath(400, 6, 4, 100, 0, 10)} fill="none" stroke="currentColor" strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
          </svg>
        </div>
        <p className="mt-1.5 font-mono text-[0.7rem] tracking-wide text-white">
          <span ref={pressureRef}>1</span> {t("hud.atm")} · {t(zoneKey(ZONES[zone].id))}
        </p>
      </div>

      {/* zone navigation, hidden on small screens */}
      <nav
        aria-label={t("hud.zones")}
        className="pointer-events-auto fixed left-4 top-1/2 hidden -translate-y-1/2 flex-col gap-4 sm:flex sm:left-6"
      >
        {ZONES.map((z, i) => (
          <button
            key={z.id}
            type="button"
            aria-label={t("hud.goto", { name: t(zoneKey(z.id)) })}
            aria-current={i === zone ? "true" : undefined}
            onClick={() =>
              document
                .getElementById(`zone-${i}`)
                ?.scrollIntoView({ behavior: store.reduced ? "auto" : "smooth", block: "center" })
            }
            className="group flex items-center gap-3"
          >
            <span
              className={`block h-2.5 w-2.5 rounded-full border border-white/70 transition ${
                i === zone ? "scale-125 bg-white" : "bg-transparent group-hover:bg-white/50"
              }`}
            />
            <span className="eyebrow text-[0.62rem] text-white/0 transition group-hover:text-white/80 group-focus-visible:text-white/80">
              {z.technical}
            </span>
          </button>
        ))}
      </nav>
    </div>
  );
}
