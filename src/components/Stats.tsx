"use client";

import { useT } from "@/lib/i18n";
import Reveal from "./Reveal";

const STATS = [
  { value: "71%", key: "stats.1" },
  { value: "5", key: "stats.2" },
  { value: "11,000 m", key: "stats.3" },
  { value: "80%+", key: "stats.4" },
] as const;

export default function Stats() {
  const { t, slots } = useT();
  return (
    <section aria-label={t("stats.aria")} className="relative px-6 pb-40 sm:px-14 lg:px-24">
      <dl className="mx-auto grid max-w-6xl grid-cols-2 gap-x-6 gap-y-6 text-shadow lg:grid-cols-4">
        {STATS.map((s, i) => (
          <Reveal key={s.key} delay={i * 90} className="glass p-5 sm:p-6">
            <dd className="font-display text-5xl leading-none sm:text-6xl">{s.value}</dd>
            <dt className="mt-3 max-w-[14rem] text-sm leading-snug text-pearl/88">{t(s.key)}</dt>
          </Reveal>
        ))}
      </dl>
      <p className="mx-auto mt-6 max-w-6xl text-xs text-pearl/75">
        {slots("stats.source", {
          link: (
            <a className="underline underline-offset-4 hover:text-aqua" href="https://oceanexplorer.noaa.gov" rel="noopener">
          NOAA Ocean Exploration
        </a>
          ),
        })}
      </p>
    </section>
  );
}
