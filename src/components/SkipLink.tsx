"use client";

import { useT } from "@/lib/i18n";

/** First thing a keyboard user reaches: jumps past the controls straight to the story. */
export default function SkipLink() {
  const { t } = useT();
  return (
    <a
      href="#top"
      className="fixed start-4 top-4 z-[120] -translate-y-24 rounded-full bg-white px-5 py-2.5 font-mono text-xs uppercase tracking-[0.14em] text-ink transition focus:translate-y-0"
    >
      {t("a11y.skip")}
    </a>
  );
}
