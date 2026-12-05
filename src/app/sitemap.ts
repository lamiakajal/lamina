import type { MetadataRoute } from "next";
import { LANGS, pathFor } from "@/lib/i18n/lang";
import { SITE } from "@/lib/site";

const abs = (path: string) => (path === "/" ? SITE.url : `${SITE.url}${path}`);

export default function sitemap(): MetadataRoute.Sitemap {
  const languages = {
    ...Object.fromEntries(LANGS.map((l) => [l.code, abs(pathFor(l.code))])),
    "x-default": abs("/"),
  };
  // one entry per language, each listing all the others
  return LANGS.map((l) => ({
    url: abs(pathFor(l.code)),
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: l.code === "en" ? 1 : 0.8,
    alternates: { languages },
  }));
}
