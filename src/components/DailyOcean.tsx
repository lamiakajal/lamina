"use client";

import { useEffect, useState } from "react";
import { useT, type Key } from "@/lib/i18n";
import { dailyIndex, dayNumber } from "@/lib/daily";
import { speciesText } from "@/lib/i18n/content/lookup";
import { hasCreature } from "@/lib/media";
import { SPECIES_PAGES, speciesPath } from "@/lib/speciesPages";
import Missions from "./Missions";
import Reveal from "./Reveal";

const FACTS = 6;

/** One animal and one fact that change every day. It is worked out in the browser, so the visitor's own day counts. */
export default function DailyOcean() {
  const { t, lang } = useT();
  const [day, setDay] = useState<number | null>(null);
  const [extra, setExtra] = useState(0);

  // the date is only known in the browser; until then the section keeps its height and stays empty
  useEffect(() => setDay(dayNumber(new Date())), []);

  const page = day === null ? null : SPECIES_PAGES[dailyIndex(day, SPECIES_PAGES.length)];
  const s = page ? speciesText(lang, page.species) : null;
  const photo = page?.species.file && hasCreature(page.species.file) ? `/creatures/${page.species.file}.webp` : null;
  const fact = day === null ? null : (dailyIndex(day, FACTS, 3) + extra) % FACTS;

  return (
    <section aria-labelledby="daily-title" className="relative px-6 py-20 sm:px-14 lg:px-24">
      <div className="mx-auto max-w-6xl">
        <p className="eyebrow text-[0.7rem] text-brass">{t("daily.eyebrow")}</p>
        <h2 id="daily-title" className="sr-only">
          {t("daily.eyebrow")}
        </h2>
        <div className="mt-6 grid min-h-[22rem] gap-x-6 md:grid-cols-2">
          {page && s && (
            <Reveal className="glass mb-6 grid items-center gap-4 p-5 sm:grid-cols-[minmax(0,12rem)_1fr]">
              <figure className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-xl">
                {photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={photo} alt={s.name} width={800} height={600} loading="lazy" decoding="async" className="h-full w-full object-contain" />
                ) : null}
              </figure>
              <div>
                <p className="eyebrow text-[0.62rem] text-aqua">{t("daily.animal")}</p>
                <h3 className="mt-2 font-display text-3xl leading-tight">{s.name}</h3>
                <p className="font-display text-base italic text-aqua/90">{s.latin}</p>
                <p className="mt-3 text-sm leading-relaxed text-pearl/85">{s.note}</p>
                <a
                  href={speciesPath(lang, page.slug)}
                  hrefLang={lang}
                  className="mt-4 inline-block font-mono text-[0.68rem] uppercase tracking-[0.16em] text-aqua underline-offset-4 hover:underline"
                >
                  {t("daily.cta")}
                  <span className="sr-only"> · {s.name}</span>
                </a>
              </div>
            </Reveal>
          )}
          {fact !== null && (
            <Reveal className="glass mb-6 flex flex-col justify-between gap-6 p-6" delay={80}>
              <div>
                <p className="eyebrow text-[0.62rem] text-aqua">{t("daily.fact")}</p>
                <p aria-live="polite" className="mt-3 font-display text-2xl leading-snug sm:text-3xl">
                  {t(`fact.${fact + 1}` as Key)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setExtra((n) => n + 1)}
                className="self-start rounded-full border border-white/40 px-5 py-2.5 font-mono text-[0.68rem] uppercase tracking-[0.16em] transition hover:border-aqua hover:text-aqua"
              >
                {t("daily.another")}
              </button>
            </Reveal>
          )}
          <Missions />
        </div>
      </div>
    </section>
  );
}
