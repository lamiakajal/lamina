"use client";

import { useT } from "@/lib/i18n";
import Reveal from "./Reveal";

export default function Intro() {
  const { t, rich } = useT();
  return (
    <section id="intro" className="relative px-6 py-36 sm:px-14 lg:px-24">
      <div className="glass mx-auto grid max-w-6xl gap-12 p-8 text-shadow sm:p-12 lg:grid-cols-[1.35fr_1fr] lg:items-end lg:gap-20">
        <Reveal>
          <p className="eyebrow text-brass">{t("intro.eyebrow")}</p>
          <h2 className="mt-6 font-display text-[clamp(2.4rem,6vw,4.75rem)] leading-[1.04]">
            {rich("intro.title", (x, i) => (
              <em key={i} className="text-aqua">
                {x}
              </em>
            ))}
          </h2>
        </Reveal>
        <Reveal delay={150} className="space-y-5 text-lg leading-relaxed text-pearl/95">
          <p>{t("intro.p1")}</p>
          <p>{t("intro.p2")}</p>
        </Reveal>
      </div>
    </section>
  );
}
