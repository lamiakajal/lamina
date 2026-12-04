"use client";

import { useT, type Key } from "@/lib/i18n";
import Reveal from "./Reveal";

const PILLARS = ["1", "2", "3"] as const;

export default function Programme() {
  const { t } = useT();
  return (
    <section id="programme" aria-labelledby="programme-title" className="relative px-6 py-32 sm:px-14 lg:px-24">
      <div className="mx-auto max-w-6xl text-shadow">
        <Reveal className="glass max-w-2xl p-6 sm:p-8">
          <p className="eyebrow text-brass">{t("prog.eyebrow")}</p>
          <h2 id="programme-title" className="mt-5 font-display text-[clamp(2.5rem,6vw,4.5rem)] leading-[1.04]">
            {t("prog.title")}
          </h2>
          <p className="mt-4 text-sm text-pearl/78">{t("prog.note")}</p>
        </Reveal>

        <ul className="mt-16 grid gap-10 md:grid-cols-3">
          {PILLARS.map((p, i) => (
            <li key={p}>
              <Reveal delay={i * 110} className="glass h-full p-6 sm:p-8">
                <span className="font-mono text-sm text-brass">0{p}</span>
                <h3 className="mt-3 font-display text-4xl">{t(`prog.${p}.title` as Key)}</h3>
                <p className="mt-4 leading-relaxed text-pearl/90">{t(`prog.${p}.text` as Key)}</p>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
