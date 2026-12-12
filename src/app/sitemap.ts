import type { MetadataRoute } from "next";
import { LANGS, pathFor } from "@/lib/i18n/lang";
import { SITE } from "@/lib/site";
import { SPECIES_PAGES, speciesPath } from "@/lib/speciesPages";

const abs = (path: string) => (path === "/" ? SITE.url : `${SITE.url}${path}`);

export default function sitemap(): MetadataRoute.Sitemap {
  const languages = {
    ...Object.fromEntries(LANGS.map((l) => [l.code, abs(pathFor(l.code))])),
    "x-default": abs("/"),
  };
  // one entry per language, each listing all the others
  const home = LANGS.map((l) => ({
    url: abs(pathFor(l.code)),
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: l.code === "en" ? 1 : 0.8,
    alternates: { languages },
  }));

  // and one page per animal in every language
  const animals = SPECIES_PAGES.flatMap((p) => {
    const alt = {
      ...Object.fromEntries(LANGS.map((l) => [l.code, abs(speciesPath(l.code, p.slug))])),
      "x-default": abs(speciesPath("en", p.slug)),
    };
    return LANGS.map((l) => ({
      url: abs(speciesPath(l.code, p.slug)),
      lastModified: new Date(),
      changeFrequency: "yearly" as const,
      priority: l.code === "en" ? 0.6 : 0.5,
      alternates: { languages: alt },
    }));
  });

  return [...home, ...animals];
}
