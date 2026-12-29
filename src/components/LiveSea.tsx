"use client";

import { useEffect, useState } from "react";
import { useT, type Key } from "@/lib/i18n";
import { DEFAULT_PLACE, PLACES, isPlaceId, type PlaceId } from "@/lib/places";
import DepthChart from "./DepthChart";

type Reading = { sst: number | null; wave: number | null };
const fmt = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1, minimumFractionDigits: 1 });
const PLACE_KEY = "lamina-place";
const FACT: Record<PlaceId, Key> = { na: "live.deep", bob: "place.bob.fact", mar: "place.mar.fact", ct: "place.ct.fact" };

/** A card with the real sea surface temperature and wave height of a sea the visitor picks, and a chart of how it changes with depth. */
export default function LiveSea() {
  const { t } = useT();
  const [place, setPlace] = useState<PlaceId>(DEFAULT_PLACE);
  const [reading, setReading] = useState<Reading | null>(null);
  const [failed, setFailed] = useState(false);

  // the sea chosen last time
  useEffect(() => {
    try {
      const saved = localStorage.getItem(PLACE_KEY);
      if (isPlaceId(saved)) setPlace(saved);
    } catch {
      // storage can be blocked; the card then starts in the North Atlantic each visit
    }
  }, []);

  useEffect(() => {
    const ctl = new AbortController();
    setReading(null);
    setFailed(false);
    fetch(`/api/ocean?place=${place}`, { signal: ctl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("no data"))))
      .then((d: { ok?: boolean; sst: number | null; wave: number | null }) => {
        if (d.ok) setReading({ sst: d.sst, wave: d.wave });
        else setFailed(true);
      })
      .catch((e) => {
        if (e?.name !== "AbortError") setFailed(true);
      });
    return () => ctl.abort();
  }, [place]);

  const choose = (id: PlaceId) => {
    setPlace(id);
    try {
      localStorage.setItem(PLACE_KEY, id);
    } catch {
      // not remembered, fine
    }
  };

  const show = (v: number | null | undefined, unit: string) => (typeof v === "number" ? `${fmt.format(v)} ${unit}` : "—");
  const name = t(`place.${place}` as Key);

  return (
    <aside aria-label={t("live.now", { place: name })} className="mt-8 rounded-2xl border border-aqua/40 bg-aqua/10 p-5">
      <div role="radiogroup" aria-label={t("live.place")} className="flex flex-wrap gap-2">
        {PLACES.map((p) => (
          <button
            key={p.id}
            type="button"
            role="radio"
            aria-checked={place === p.id}
            onClick={() => choose(p.id)}
            className={`rounded-full border px-3 py-1.5 text-xs transition ${
              place === p.id ? "border-aqua bg-aqua text-[#03212a] font-semibold" : "border-white/40 bg-white/5 text-white hover:border-aqua"
            }`}
          >
            {t(`place.${p.id}` as Key)}
          </button>
        ))}
      </div>
      <p className="eyebrow mt-4 flex items-center gap-2 text-[0.64rem] text-aqua">
        <span aria-hidden className="h-2 w-2 animate-pulse rounded-full bg-aqua" />
        {t("live.now", { place: name })}
      </p>
      {failed ? (
        <p className="mt-4 text-sm text-pearl/85">—</p>
      ) : (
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
      )}
      <p className="mt-4 text-sm leading-snug text-pearl/90">{t(FACT[place])}</p>
      <DepthChart surface={reading?.sst ?? 18} />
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
