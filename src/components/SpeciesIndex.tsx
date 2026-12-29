"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { useT, zoneChipKey, zoneKey } from "@/lib/i18n";
import { useSpeciesText } from "@/lib/i18n/content";
import { hasCreature } from "@/lib/media";
import { PAGE_BY_SLUG, slugOf, speciesPath } from "@/lib/speciesPages";
import { getSeen, getServerSeen, subscribeSeen, toggleSeen } from "@/lib/seen";
import { LEGENDS, SPECIES_COUNT, ZONES, type Species } from "@/lib/zones";
import { LaminaMark } from "./LaminaLogo";
import Reveal from "./Reveal";

// searches the English card and the translated one, so either spelling finds the animal
const matches = (s: Species, shown: Species, q: string) =>
  !q || `${s.name} ${shown.name} ${s.latin} ${shown.note}`.toLowerCase().includes(q);

function Card({ s: raw, index, legend, seen }: { s: Species; index: number; legend?: boolean; seen: boolean }) {
  const { t, lang } = useT();
  const tr = useSpeciesText();
  const s = tr(raw);
  const slug = slugOf(raw);
  const hasPage = !legend && PAGE_BY_SLUG.has(slug);
  return (
    <li>
      <Reveal delay={(index % 3) * 80} className="glass relative h-full p-4">
        <button
          type="button"
          onClick={() => toggleSeen(raw.name)}
          aria-pressed={seen}
          aria-label={seen ? t("guide.unmarkAria", { name: s.name }) : t("guide.markAria", { name: s.name })}
          className={`absolute right-3 top-3 z-10 rounded-full border px-2.5 py-1 font-mono text-[0.6rem] uppercase tracking-[0.16em] transition ${
            seen ? "border-aqua bg-aqua/20 text-aqua" : "border-white/30 text-pearl/85 hover:border-white/60"
          }`}
        >
          {seen ? t("guide.seen") : t("guide.mark")}
        </button>
        <figure className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-xl">
          {s.file && hasCreature(s.file) ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={`/creatures/${s.file}.webp`} alt={s.name} width={800} height={600} loading="lazy" decoding="async" className="h-full w-full object-contain p-4" />
          ) : (
            <LaminaMark size={44} className="text-pearl/20" />
          )}
        </figure>
        {legend && <p className="eyebrow mt-4 text-[0.62rem] text-brass">{t("card.legend")}</p>}
        <h4 className={`${legend ? "mt-1" : "mt-4"} text-lg font-medium text-pearl`}>{s.name}</h4>
        <p className="font-display text-base italic text-aqua/90">{s.latin}</p>
        <p className="mt-2 text-sm leading-relaxed text-pearl/85">{s.note}</p>
        {hasPage && (
          <a
            href={speciesPath(lang, slug)}
            hrefLang={lang}
            className="mt-3 inline-block font-mono text-[0.68rem] uppercase tracking-[0.16em] text-aqua underline-offset-4 hover:underline"
          >
            {t("guide.more")}<span className="sr-only"> · {s.name}</span>
          </a>
        )}
      </Reveal>
    </li>
  );
}

/** Every animal from the dive, grouped by layer. Search, filter by layer and keep track of the ones you have met. */
export default function SpeciesIndex() {
  const { t } = useT();
  const [query, setQuery] = useState("");
  const [zone, setZone] = useState<string>("all"); // zone id, "legends" or "all"
  const [hideSeen, setHideSeen] = useState(false);
  const seenList = useSyncExternalStore(subscribeSeen, getSeen, getServerSeen);
  const seen = useMemo(() => new Set(seenList), [seenList]);

  const q = query.trim().toLowerCase();
  const tr = useSpeciesText();
  const keep = (s: Species) => matches(s, tr(s), q) && !(hideSeen && seen.has(s.name));

  const groups = ZONES.map((z, zi) => ({ id: z.id, zi, z, list: z.species.filter(keep) })).filter(
    (g) => (zone === "all" || zone === g.id) && g.list.length > 0,
  );
  const legends = zone === "all" || zone === "legends" ? LEGENDS.filter(keep) : [];
  const nothing = groups.length === 0 && legends.length === 0;

  const seenReal = ZONES.reduce((n, z) => n + z.species.filter((s) => seen.has(s.name)).length, 0);
  const chip = (on: boolean) =>
    `rounded-full border px-3.5 py-1.5 font-mono text-[0.68rem] uppercase tracking-[0.14em] transition ${
      on ? "border-white bg-white/90 text-ink" : "border-white/30 text-pearl/80 hover:border-white/60"
    }`;

  return (
    <section id="field-guide" aria-labelledby="guide-title" className="relative px-6 py-32 sm:px-14 lg:px-24">
      <div className="mx-auto max-w-6xl">
        <Reveal className="max-w-2xl text-shadow">
          <p className="eyebrow text-brass">{t("guide.eyebrow")}</p>
          <h2 id="guide-title" className="mt-5 font-display text-[clamp(2.5rem,6vw,4.5rem)] leading-[1.04]">
            {t("guide.title")}
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-pearl/92">
            {t("guide.intro", { n: SPECIES_COUNT })}
          </p>
        </Reveal>

        <div className="glass mt-12 space-y-4 p-4 sm:p-5">
          <div className="flex flex-wrap items-center gap-3">
            <label className="sr-only" htmlFor="guide-search">
              {t("guide.searchLabel")}
            </label>
            <input
              id="guide-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("guide.search")}
              className="min-w-0 flex-1 rounded-full border border-white/30 bg-black/20 px-4 py-2 text-sm text-pearl placeholder:text-pearl/50 focus:border-aqua focus:outline-none sm:max-w-sm"
            />
            <p className="font-mono text-xs text-pearl/80" aria-live="polite">
              {t("guide.count", { a: seenReal, b: SPECIES_COUNT })}
            </p>
            <button type="button" aria-pressed={hideSeen} onClick={() => setHideSeen((v) => !v)} className={chip(hideSeen)}>
              {t("guide.hide")}
            </button>
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label={t("guide.filter")}>
            <button type="button" aria-pressed={zone === "all"} onClick={() => setZone("all")} className={chip(zone === "all")}>
              {t("guide.all")}
            </button>
            {ZONES.map((z) => (
              <button key={z.id} type="button" aria-pressed={zone === z.id} onClick={() => setZone(z.id)} className={chip(zone === z.id)}>
                {t(zoneChipKey(z.id))}
              </button>
            ))}
            <button type="button" aria-pressed={zone === "legends"} onClick={() => setZone("legends")} className={chip(zone === "legends")}>
              {t("guide.legends")}
            </button>
          </div>
        </div>

        <div className="mt-16 space-y-24">
          {groups.map(({ id, zi, z, list }) => (
            <div key={id}>
              <Reveal className="flex items-baseline justify-between gap-6 border-b border-pearl/20 pb-4">
                <h3 className="font-display text-3xl sm:text-4xl">
                  <span className="mr-4 font-mono text-sm text-brass">0{zi + 1}</span>
                  {t(zoneKey(z.id))}
                </h3>
                <p className="eyebrow hidden text-[0.65rem] text-pearl/78 sm:block">
                  {t("guide.to", { a: z.from.toLocaleString("en-US"), b: z.to.toLocaleString("en-US") })}
                </p>
              </Reveal>
              <ul className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
                {list.map((s, i) => (
                  <Card key={s.name} s={s} index={i} seen={seen.has(s.name)} />
                ))}
              </ul>
            </div>
          ))}

          {legends.length > 0 && (
            <div>
              <Reveal className="flex items-baseline justify-between gap-6 border-b border-pearl/20 pb-4">
                <h3 className="font-display text-3xl sm:text-4xl">
                  <span className="mr-4 font-mono text-sm text-brass">06</span>
                  {t("guide.legends")}
                </h3>
                <p className="eyebrow hidden text-[0.65rem] text-pearl/78 sm:block">{t("guide.notReal")}</p>
              </Reveal>
              <ul className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
                {legends.map((s, i) => (
                  <Card key={s.name} s={s} index={i} legend seen={seen.has(s.name)} />
                ))}
              </ul>
            </div>
          )}

          {nothing && (
            <p className="text-center text-pearl/80" role="status">
              {t("guide.none")}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
