"use client";

import { useEffect, useRef } from "react";
import { useT } from "@/lib/i18n";
import { depthAt, store } from "@/lib/store";
import { MAX_DEPTH, chartX, pressureAtm, tempAt } from "@/lib/telemetry";

const W = 320;
const H = 150;
const PAD = { l: 8, r: 8, t: 12, b: 22 };
const STOPS = [0, 200, 1000, 4000, 11000];

/** Temperature and pressure by depth, with a marker that follows how far down the visitor has scrolled. */
export default function DepthChart({ surface }: { surface: number }) {
  const { t } = useT();
  const marker = useRef<SVGGElement>(null);
  const label = useRef<SVGTextElement>(null);
  const tx = (d: number) => PAD.l + chartX(d) * (W - PAD.l - PAD.r);
  const top = Math.max(surface, 4);
  const yT = (c: number) => PAD.t + (1 - (c - 2) / Math.max(1, top - 2)) * (H - PAD.t - PAD.b);
  const yP = (a: number) => PAD.t + (1 - (a - 1) / (pressureAtm(MAX_DEPTH) - 1)) * (H - PAD.t - PAD.b);

  const samples = Array.from({ length: 60 }, (_, i) => (i / 59) ** 2 * MAX_DEPTH);
  const line = (f: (d: number) => number) => samples.map((d, i) => `${i ? "L" : "M"}${tx(d).toFixed(1)} ${f(d).toFixed(1)}`).join("");

  useEffect(() => {
    let raf = 0;
    let last = -1;
    const loop = () => {
      const d = depthAt(store.current);
      if (Math.abs(d - last) > 1) {
        last = d;
        const x = tx(d);
        marker.current?.setAttribute("transform", `translate(${x.toFixed(1)} 0)`);
        // the text flips to the other side near the right edge so it never leaves the chart
        label.current?.setAttribute("text-anchor", x > W * 0.6 ? "end" : "start");
        label.current?.setAttribute("x", x > W * 0.6 ? "-5" : "5");
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
    // the chart's own shape never changes, so the loop is set up once
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <figure className="mt-5" dir="ltr">
      <figcaption className="eyebrow text-[0.62rem] text-pearl/80">{t("chart.title")}</figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={t("chart.title")} className="mt-2 w-full">
        {STOPS.map((d) => (
          <g key={d}>
            <line x1={tx(d)} x2={tx(d)} y1={PAD.t} y2={H - PAD.b} stroke="white" strokeOpacity=".12" />
            <text x={tx(d)} y={H - 6} fill="white" fillOpacity=".6" fontSize="8" textAnchor={d === 0 ? "start" : d === MAX_DEPTH ? "end" : "middle"}>
              {d === 0 ? "0" : `${d.toLocaleString("en-US")} m`}
            </text>
          </g>
        ))}
        <path d={line((d) => yT(tempAt(d, surface)))} fill="none" stroke="#6fe3d4" strokeWidth="2" />
        <path d={line((d) => yP(pressureAtm(d)))} fill="none" stroke="#e8c27a" strokeWidth="2" />
        <g ref={marker} transform={`translate(${tx(0)} 0)`}>
          <line y1={PAD.t} y2={H - PAD.b} stroke="white" strokeOpacity=".85" strokeDasharray="3 3" />
          <text ref={label} x="5" y={PAD.t + 8} fill="white" fontSize="8.5">
            {t("chart.you")}
          </text>
        </g>
      </svg>
      <p className="mt-1 flex flex-wrap gap-x-4 text-[0.7rem] text-pearl/85">
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden className="h-0.5 w-4 bg-[#6fe3d4]" />
          {t("chart.temp")}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden className="h-0.5 w-4 bg-[#e8c27a]" />
          {t("chart.press")}
        </span>
      </p>
      <p className="mt-1 text-[0.65rem] text-pearl/70">{t("chart.note")}</p>
    </figure>
  );
}
