import type { Metadata } from "next";
import { notFound } from "next/navigation";
import LaminaLogo from "@/components/LaminaLogo";
import { speciesText } from "@/lib/i18n/content/lookup";
import { tt } from "@/lib/i18n/dicts";
import { LANGS, isLang, pathFor, type LangCode } from "@/lib/i18n/lang";
import { hasCreature } from "@/lib/media";
import { PAGE_BY_SLUG, SPECIES_PAGES, speciesPath } from "@/lib/speciesPages";
import { SITE } from "@/lib/site";
import { ZONES } from "@/lib/zones";

export const dynamicParams = false;
export const generateStaticParams = () => LANGS.flatMap((l) => SPECIES_PAGES.map((p) => ({ lang: l.code, slug: p.slug })));

type Props = { params: Promise<{ lang: string; slug: string }> };
const fmt = new Intl.NumberFormat("en-US");

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  const page = PAGE_BY_SLUG.get(slug);
  if (!isLang(lang) || !page) return {};
  const s = speciesText(lang, page.species);
  const title = `${s.name} (${s.latin})`;
  const here = speciesPath(lang, slug);
  const image = page.species.file && hasCreature(page.species.file) ? `/creatures/${page.species.file}.webp` : "/opengraph-image";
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
      images: [{ url: image, alt: s.name }],
    },
    twitter: { card: "summary_large_image", title, description: s.note, creator: SITE.author.handle, images: [image] },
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
  const others = SPECIES_PAGES.filter((p) => p.zoneId === page.zoneId && p.slug !== slug).slice(0, 8);

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0b5f7a] via-[#06293c] to-ink px-6 py-8 sm:px-14 lg:px-24">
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
            <img src={photo} alt={s.name} className="h-full w-full object-contain" />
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
