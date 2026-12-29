"use client";

import { useT } from "@/lib/i18n";
import { pathFor } from "@/lib/i18n/lang";

/** A page that does not exist (for example an animal that was removed), in the visitor's language and the site's look. */
export default function NotFound() {
  const { t, lang } = useT();
  return (
    <main className="grid min-h-[100svh] place-items-center bg-[radial-gradient(ellipse_at_50%_0%,#0b6f8a_0%,#06303f_45%,#03080d_100%)] px-4 py-16">
      <div className="glass w-[min(32rem,100%)] p-8 text-center">
        <p className="eyebrow text-[0.65rem] text-aqua">404</p>
        <h1 className="mt-3 font-display text-4xl leading-tight text-white">{t("nf.title")}</h1>
        <p className="mt-4 text-sm leading-relaxed text-white/85">{t("nf.body")}</p>
        <a
          href={pathFor(lang)}
          className="mt-7 inline-block rounded-full border border-aqua bg-aqua px-6 py-3 text-sm font-semibold tracking-wide text-[#03212a] transition hover:bg-[#bff7ef]"
        >
          {t("err.home")}
        </a>
      </div>
    </main>
  );
}
