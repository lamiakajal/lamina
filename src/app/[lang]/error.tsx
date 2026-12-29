"use client";

import { useEffect } from "react";
import { useT } from "@/lib/i18n";
import { pathFor } from "@/lib/i18n/lang";
import { reportError } from "@/lib/report";

/** Shown when a page breaks, in the visitor's language and the site's look, with a way to try again. */
export default function RouteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const { t, lang } = useT();
  useEffect(() => {
    reportError(error, { where: "route", digest: error.digest });
  }, [error]);

  return (
    <main className="grid min-h-[100svh] place-items-center bg-[radial-gradient(ellipse_at_50%_0%,#0b6f8a_0%,#06303f_45%,#03080d_100%)] px-4 py-16">
      <div role="alert" className="glass w-[min(32rem,100%)] p-8 text-center">
        <h1 className="font-display text-4xl leading-tight text-white">{t("err.title")}</h1>
        <p className="mt-4 text-sm leading-relaxed text-white/85">{t("err.body")}</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="rounded-full border border-aqua bg-aqua px-6 py-3 text-sm font-semibold tracking-wide text-[#03212a] transition hover:bg-[#bff7ef]"
          >
            {t("err.retry")}
          </button>
          <a href={pathFor(lang)} className="rounded-full border border-white/40 px-6 py-3 text-sm tracking-wide text-white transition hover:border-aqua hover:text-aqua">
            {t("err.home")}
          </a>
        </div>
      </div>
    </main>
  );
}
