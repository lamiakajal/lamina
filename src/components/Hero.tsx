"use client";

import { useT } from "@/lib/i18n";
import { SITE } from "@/lib/site";
import { setTour } from "@/lib/tour";
import WaveMark from "./WaveMark";

export default function Hero() {
  const { t } = useT();
  return (
    <header className="relative flex min-h-svh items-end px-6 pb-20 pt-32 sm:px-14 sm:pb-28 lg:px-24">
      <div className="max-w-5xl text-shadow">
        <p className="eyebrow text-brass">{t("hero.eyebrow")}</p>
        <h1 className="mt-5 font-display text-[clamp(5rem,17vw,14rem)] leading-[0.86] tracking-tight">
          <WaveMark />
        </h1>
        <p className="mt-8 max-w-xl text-lg leading-relaxed text-pearl sm:text-xl">
          {t("hero.lead")}
        </p>
        <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
          <a
            href="#intro"
            className="group inline-flex items-center gap-3 rounded-full border border-white/70 bg-white/10 px-6 py-3 text-sm tracking-wide backdrop-blur-sm transition hover:border-aqua hover:bg-white/20 hover:shadow-[0_0_20px_rgba(111,227,212,0.5)]"
          >
            {t("hero.begin")}
            <span aria-hidden className="transition group-hover:translate-y-0.5">↓</span>
          </a>
          <button
            type="button"
            onClick={() => setTour(true)}
            className="attract inline-flex items-center gap-3 rounded-full border border-aqua bg-aqua px-6 py-3 text-sm font-semibold tracking-wide text-[#03212a] shadow-[0_0_22px_rgba(111,227,212,0.55)] transition hover:bg-[#bff7ef] hover:shadow-[0_0_30px_rgba(111,227,212,0.85)]"
          >
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
              <path d="M3 2v10l9-5z" fill="currentColor" />
            </svg>
            {t("tour.start")}
          </button>
          <p className="eyebrow text-[0.65rem] text-pearl/80">{t("hero.hint")}</p>
        </div>
        <p className="eyebrow mt-16 text-[0.65rem] text-pearl/75">{t("hero.credit", { name: SITE.author.name })}</p>
      </div>
    </header>
  );
}
