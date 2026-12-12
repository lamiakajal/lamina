"use client";

import { useEffect, useState } from "react";
import { useT } from "@/lib/i18n";

type Reading = { sst: number | null; wave: number | null };
const fmt = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1, minimumFractionDigits: 1 });

/** A small card with the real sea surface temperature and wave height in the North Atlantic right now. */
export default function LiveSea() {
  const { t } = useT();
  const [reading, setReading] = useState<Reading | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const ctl = new AbortController();
    fetch("/api/ocean", { signal: ctl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("no data"))))
      .then((d: { ok?: boolean; sst: number | null; wave: number | null }) => {
        if (d.ok) setReading({ sst: d.sst, wave: d.wave });
        else setFailed(true);
      })
      .catch((e) => {
        if (e?.name !== "AbortError") setFailed(true);
      });
    return () => ctl.abort();
  }, []);

  // if the data cannot be reached the card simply is not there
  if (failed) return null;

  const show = (v: number | null | undefined, unit: string) => (typeof v === "number" ? `${fmt.format(v)} ${unit}` : "—");

  return (
    <aside aria-label={t("live.title")} className="mt-8 rounded-2xl border border-aqua/40 bg-aqua/10 p-5">
      <p className="eyebrow flex items-center gap-2 text-[0.64rem] text-aqua">
        <span aria-hidden className="h-2 w-2 animate-pulse rounded-full bg-aqua" />
        {t("live.title")}
      </p>
      <dl className="mt-4 grid grid-cols-2 gap-4">
        <div>
          <dt className="eyebrow text-[0.62rem] text-pearl/80">{t("live.temp")}</dt>
          <dd className="mt-1 font-display text-3xl tabular-nums" dir="ltr">
            {show(reading?.sst, "°C")}
          </dd>
        </div>
        <div>
          <dt className="eyebrow text-[0.62rem] text-pearl/80">{t("live.wave")}</dt>
          <dd className="mt-1 font-display text-3xl tabular-nums" dir="ltr">
            {show(reading?.wave, "m")}
          </dd>
        </div>
      </dl>
      <p className="mt-4 text-sm leading-snug text-pearl/90">{t("live.deep")}</p>
      <p className="mt-3 text-[0.7rem] leading-snug text-pearl/75">
        {t("live.source")}{" "}
        <a className="underline underline-offset-2 hover:text-aqua" href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">
          Open-Meteo.com
        </a>
        , Copernicus Marine, ECMWF
      </p>
    </aside>
  );
}
