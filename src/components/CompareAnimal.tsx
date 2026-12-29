"use client";

import { useState } from "react";
import { useT, zoneKey } from "@/lib/i18n";
import { depthGap } from "@/lib/daily";
import type { LangCode } from "@/lib/i18n/lang";
import { speciesPath } from "@/lib/speciesPages";
import { ZONES } from "@/lib/zones";

export type CompareItem = { slug: string; name: string; latin: string; note: string; zoneId: string; zoneIndex: number };

const fmt = new Intl.NumberFormat("en-US");

function Side({ item }: { item: CompareItem }) {
  const { t } = useT();
  const z = ZONES[item.zoneIndex];
  return (
    <div className="glass p-5">
      <h3 className="text-lg font-medium">{item.name}</h3>
      <p className="font-display text-base italic text-aqua/90">{item.latin}</p>
      <p className="eyebrow mt-3 text-[0.62rem] text-brass">{t(zoneKey(item.zoneId))}</p>
      <p className="text-sm text-pearl/85">{t("cmp.range", { from: fmt.format(z.from), to: fmt.format(z.to) })}</p>
      <p className="mt-3 text-sm leading-relaxed text-pearl/85">{item.note}</p>
    </div>
  );
}

/** Put this animal beside any other one: where each lives, how far apart they are, what each is known for. */
export default function CompareAnimal({ base, others, lang }: { base: CompareItem; others: CompareItem[]; lang: LangCode }) {
  const { t } = useT();
  const [slug, setSlug] = useState("");
  const other = others.find((o) => o.slug === slug);

  let verdict = "";
  if (other) {
    const gap = depthGap(ZONES[base.zoneIndex], ZONES[other.zoneIndex]);
    if (gap === 0) verdict = t("cmp.same", { layer: t(zoneKey(base.zoneId)) });
    else if (gap > 0) verdict = t("cmp.deeper", { name: other.name, n: fmt.format(gap) });
    else verdict = t("cmp.deeper", { name: base.name, n: fmt.format(-gap) });
  }

  return (
    <section aria-labelledby="cmp-title" lang={lang} className="mx-auto mt-14 max-w-5xl">
      <h2 id="cmp-title" className="font-display text-3xl">
        {t("cmp.title")}
      </h2>
      <label className="sr-only" htmlFor="cmp-pick">
        {t("cmp.pick")}
      </label>
      <select
        id="cmp-pick"
        value={slug}
        onChange={(e) => setSlug(e.target.value)}
        className="mt-4 w-full max-w-sm rounded-xl border border-white/30 bg-ink/60 px-4 py-3 text-pearl sm:w-auto"
      >
        <option value="">{t("cmp.pick")}</option>
        {others.map((o) => (
          <option key={o.slug} value={o.slug}>
            {o.name}
          </option>
        ))}
      </select>
      {other && (
        <div className="mt-6" aria-live="polite">
          <div className="grid gap-4 sm:grid-cols-2">
            <Side item={base} />
            <Side item={other} />
          </div>
          <p className="mt-4 text-pearl/90">{verdict}</p>
          <a href={speciesPath(lang, other.slug)} className="mt-2 inline-block text-aqua underline underline-offset-4">
            {other.name}
          </a>
        </div>
      )}
    </section>
  );
}
