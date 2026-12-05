// The languages the site speaks. Plain data, so the server can use it too (routes, metadata, sitemap).

export const LANGS = [
  { code: "en", native: "English", dir: "ltr", og: "en_US" },
  { code: "bn", native: "বাংলা", dir: "ltr", og: "bn_IN" },
  { code: "zh", native: "中文", dir: "ltr", og: "zh_CN" },
  { code: "ar", native: "العربية", dir: "rtl", og: "ar_AR" },
  { code: "ur", native: "اردو", dir: "rtl", og: "ur_PK" },
  { code: "it", native: "Italiano", dir: "ltr", og: "it_IT" },
  { code: "de", native: "Deutsch", dir: "ltr", og: "de_DE" },
] as const;

export type LangCode = (typeof LANGS)[number]["code"];

export const DEFAULT_LANG: LangCode = "en";

export const isLang = (c: string | null | undefined): c is LangCode => LANGS.some((l) => l.code === c);

/** English lives at the root, every other language under its own code. */
export const pathFor = (code: LangCode) => (code === DEFAULT_LANG ? "/" : `/${code}`);
