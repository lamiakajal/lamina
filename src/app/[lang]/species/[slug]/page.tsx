import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CompareAnimal from "@/components/CompareAnimal";
import DepthGauge from "@/components/DepthGauge";
import LaminaLogo from "@/components/LaminaLogo";
import { FACT_SHEET, sizeText } from "@/lib/factSheet";
import { speciesText } from "@/lib/i18n/content/lookup";
import { tt } from "@/lib/i18n/dicts";
import { LANGS, isLang, pathFor, type LangCode } from "@/lib/i18n/lang";
import { hasCreature } from "@/lib/media";
import { PAGE_BY_SLUG, SPECIES_PAGES, neighbours, speciesPath } from "@/lib/speciesPages";
import { SITE } from "@/lib/site";
import { ZONES } from "@/lib/zones";

export const dynamicParams = false;
export const generateStaticParams = () => LANGS.flatMap((l) => SPECIES_PAGES.map((p) => ({ lang: l.code, slug: p.slug })));

type Props = { params: Promise<{ lang: string; slug: string }> };
const fmt = new Intl.NumberFormat("en-US");

// each layer's page is tinted like the water of that layer
const TINT = [
  "from-[#1796b3] via-[#0a5f80] to-[#06263a]",
  "from-[#0b5f7a] via-[#073049] to-[#031018]",
  "from-[#0a3556] via-[#061c30] to-[#02080f]",
  "from-[#061a2c] via-[#040f1b] to-[#020509]",
  "from-[#050d17] via-[#03080d] to-[#010304]",
];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  const page = PAGE_BY_SLUG.get(slug);
  if (!isLang(lang) || !page) return {};
  const s = speciesText(lang, page.species);
  const title = `${s.name} (${s.latin})`;
  const here = speciesPath(lang, slug);
  const og = LANGS.find((l) => l.code === lang)?.og ?? "en_US";

  return {
    title,
    description: s.note,
    alternates: {
      canonical: here,
      languages: { ...Object.fromEntries(LANGS.map((l) => [l.code, speciesPath(l.code, slug)])), "x-default": speciesPath("en", slug) },
    },
    openGraph: {
      type: "article",
      url: here,
      siteName: SITE.name,
      title,
      description: s.note,
      locale: og,
      // the picture comes from opengraph-image.tsx beside this file (a share card drawn for each animal)
    },
    twitter: { card: "summary_large_image", title, description: s.note, creator: SITE.author.handle },
  };
}

export default async function SpeciesPageView({ params }: Props) {
  const { lang: raw, slug } = await params;
  const page = PAGE_BY_SLUG.get(slug);
  if (!isLang(raw) || !page) notFound();
  const lang: LangCode = raw;
  const zone = ZONES[page.zoneIndex];
  const s = speciesText(lang, page.species);
  const home = pathFor(lang);
  const zoneName = tt(lang, `zn.${page.zoneId}` as Parameters<typeof tt>[1]);
  const photo = page.species.file && hasCreature(page.species.file) ? `/creatures/${page.species.file}.webp` : null;
  const around = neighbours(slug);
  const facts = FACT_SHEET[slug];
  const size = facts?.maxM !== undefined ? sizeText(facts.maxM) : null;
  const others = SPECIES_PAGES.filter((p) => p.zoneId === page.zoneId && p.slug !== slug).slice(0, 8);

  return (
    <div className={`relative min-h-screen bg-gradient-to-b ${TINT[page.zoneIndex] ?? TINT[1]} px-6 py-8 sm:px-14 lg:px-24`}>
      <div aria-hidden className="species-snow pointer-events-none absolute inset-0" />
      <script
        type="application/ld+json"
        // "<" is escaped so that nothing in the text can close the script tag
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            {
              "@context": "https://schema.org",
              "@type": "Article",
              headline: s.name,
              description: s.note,
              inLanguage: lang,
              image: photo ? `${SITE.url}${photo}` : undefined,
              url: `${SITE.url}${speciesPath(lang, slug)}`,
              author: { "@type": "Person", name: SITE.author.name, url: SITE.author.url },
              about: { "@type": "Taxon", name: s.latin, alternateName: s.name },
            },
            {
              "@context": "https://schema.org",
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: SITE.name, item: `${SITE.url}${home === "/" ? "" : home}` },
                { "@type": "ListItem", position: 2, name: zoneName, item: `${SITE.url}${home === "/" ? "" : home}#zone-${page.zoneIndex}` },
                { "@type": "ListItem", position: 3, name: s.name },
              ],
            },
          ]).replace(/</g, "\\u003c"),
        }}
      />
      <header className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4">
        <a href={home} aria-label={tt(lang, "hud.home")} className="inline-flex items-center gap-3">
          <LaminaLogo size={28} />
        </a>
        <nav aria-label={tt(lang, "lang.label")} className="flex flex-wrap gap-2 text-sm">
          {LANGS.map((l) => (
            <a
              key={l.code}
              href={speciesPath(l.code, slug)}
              hrefLang={l.code}
              lang={l.code}
              aria-current={l.code === lang ? "true" : undefined}
              className={`rounded-full border px-3 py-1 ${l.code === lang ? "border-aqua text-aqua" : "border-white/30 text-pearl/85 hover:border-white/60"}`}
            >
              {l.native}
            </a>
          ))}
        </nav>
      </header>

      <main className="mx-auto mt-12 grid max-w-5xl gap-10 md:grid-cols-2 md:items-center">
        <figure className="glass flex aspect-[4/3] items-center justify-center overflow-hidden p-6">
          {photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photo} alt={s.name} width={800} height={600} fetchPriority="high" decoding="async" className="h-full w-full object-contain" />
          ) : (
            <LaminaLogo size={72} />
          )}
        </figure>
        <div>
          <p className="eyebrow text-brass">{zoneName}</p>
          <h1 className="mt-3 font-display text-[clamp(2.4rem,6vw,4.2rem)] leading-[1.05]">{s.name}</h1>
          <p className="mt-2 font-display text-xl italic text-aqua">{s.latin}</p>
          <p className="mt-6 text-lg leading-relaxed text-pearl/92">{s.note}</p>
          <p className="eyebrow mt-8 text-[0.68rem] text-pearl/85">
            {tt(lang, "species.depth")}: <span dir="ltr">{fmt.format(zone.from)} to {fmt.format(zone.to)} m</span>
          </p>
          <DepthGauge from={zone.from} to={zone.to} label={`${tt(lang, "species.depth")}: ${fmt.format(zone.from)} to ${fmt.format(zone.to)} m`} activeZone={page.zoneIndex} />
          {facts && (
            <section aria-label={tt(lang, "facts.title")} className="glass mt-6 p-4">
              <p className="eyebrow text-[0.62rem] text-brass">{tt(lang, "facts.title")}</p>
              <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
                {size && (
                  <div>
                    <dd>{tt(lang, size.unit === "cm" ? "facts.sizeCm" : "facts.sizeM").replace("{n}", size.n)}</dd>
                  </div>
                )}
                {facts.status && (
                  <div>
                    <dt className="text-pearl/70">{tt(lang, "facts.status")}</dt>
                    <dd className="mt-0.5">
                      <span className="font-mono text-xs text-aqua">{facts.status}</span> {tt(lang, `status.${facts.status}` as Parameters<typeof tt>[1])}
                    </dd>
                  </div>
                )}
              </dl>
              {facts.status && (
                <p className="mt-3 text-xs text-pearl/70">
                  {tt(lang, "facts.source")}{" "}
                  <a className="underline underline-offset-2 hover:text-aqua" href="https://www.iucnredlist.org" rel="noopener noreferrer">
                    iucnredlist.org
                  </a>
                </p>
              )}
            </section>
          )}
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={`${home}#zone-${page.zoneIndex}`} className="rounded-full border border-aqua px-6 py-3 font-mono text-xs uppercase tracking-[0.16em] text-aqua hover:bg-aqua/15">
              {tt(lang, "species.dive")}
            </a>
            <a href={`${home}#field-guide`} className="rounded-full border border-white/50 px-6 py-3 font-mono text-xs uppercase tracking-[0.16em] hover:border-white">
              {tt(lang, "species.back")}
            </a>
          </div>
        </div>
      </main>

      <CompareAnimal
        lang={lang}
        base={{ slug, name: s.name, latin: s.latin, note: s.note, zoneId: page.zoneId, zoneIndex: page.zoneIndex }}
        others={SPECIES_PAGES.filter((p) => p.slug !== slug).map((p) => {
          const o = speciesText(lang, p.species);
          return { slug: p.slug, name: o.name, latin: o.latin, note: o.note, zoneId: p.zoneId, zoneIndex: p.zoneIndex };
        })}
      />

      {around && (
        <nav aria-label={tt(lang, "species.next")} className="mx-auto mt-12 flex max-w-5xl flex-wrap justify-between gap-3 text-sm">
          <a href={speciesPath(lang, around.prev.slug)} className="rounded-full border border-white/30 px-5 py-2.5 hover:border-aqua hover:text-aqua">
            <span aria-hidden>← </span>
            <span className="sr-only">{tt(lang, "species.prev")}: </span>
            {speciesText(lang, around.prev.species).name}
          </a>
          <a href={speciesPath(lang, around.next.slug)} className="rounded-full border border-white/30 px-5 py-2.5 hover:border-aqua hover:text-aqua">
            <span className="sr-only">{tt(lang, "species.next")}: </span>
            {speciesText(lang, around.next.species).name}
            <span aria-hidden> →</span>
          </a>
        </nav>
      )}

      {others.length > 0 && (
        <section aria-labelledby="also" className="mx-auto mt-16 max-w-5xl border-t border-white/15 pt-8">
          <h2 id="also" className="eyebrow text-[0.7rem] text-pearl/85">
            {tt(lang, "species.also")}
          </h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {others.map((o) => (
              <li key={o.slug}>
                <a href={speciesPath(lang, o.slug)} className="inline-block rounded-full border border-white/30 px-4 py-1.5 text-sm hover:border-aqua hover:text-aqua">
                  {speciesText(lang, o.species).name}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
