import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { IBM_Plex_Mono, Instrument_Serif, Manrope } from "next/font/google";
import "../globals.css";
import ErrorReporting from "@/components/ErrorReporting";
import JsonLd from "@/components/JsonLd";
import PwaRegister from "@/components/PwaRegister";
import { SITE } from "@/lib/site";
import { LANGS, isLang, pathFor, type LangCode } from "@/lib/i18n/lang";
import { META } from "@/lib/i18n/meta";
import { LangProvider } from "@/lib/i18n/provider";

const display = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-display-face",
  display: "swap",
});
const sans = Manrope({ subsets: ["latin"], variable: "--font-sans-face", display: "swap" });
const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono-face",
  display: "swap",
});

// only the seven known codes exist; anything else is a 404
export const dynamicParams = false;
export const generateStaticParams = () => LANGS.map((l) => ({ lang: l.code }));

type Props = { children: React.ReactNode; params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Pick<Props, "params">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const { title, description } = META[lang];
  const here = pathFor(lang);
  const og = LANGS.find((l) => l.code === lang)?.og ?? "en_US";

  return {
    metadataBase: new URL(SITE.url),
    title: { default: title, template: `%s | ${SITE.name}` },
    description,
    keywords: [...SITE.keywords],
    applicationName: SITE.name,
    authors: [{ name: SITE.author.name, url: SITE.author.url }],
    creator: SITE.author.name,
    publisher: SITE.author.name,
    alternates: {
      canonical: here,
      // every language points at all the others, and the bare root is the fallback
      languages: { ...Object.fromEntries(LANGS.map((l) => [l.code, pathFor(l.code)])), "x-default": "/" },
    },
    openGraph: {
      type: "website",
      url: here,
      siteName: SITE.name,
      title,
      description,
      locale: og,
      alternateLocale: LANGS.filter((l) => l.code !== lang).map((l) => l.og),
      images: [{ url: `/og/${lang}.jpg`, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      creator: SITE.author.handle,
      images: [`/og/${lang}.jpg`],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
    },
  };
}

export const viewport: Viewport = {
  themeColor: "#03080d",
  colorScheme: "dark",
  viewportFit: "cover",
};

export default async function RootLayout({ children, params }: Props) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const code: LangCode = lang;
  const current = LANGS.find((l) => l.code === code) ?? LANGS[0];

  return (
    <html lang={current.code} dir={current.dir} className={`${display.variable} ${sans.variable} ${mono.variable}`}>
      <body suppressHydrationWarning className="bg-ink font-sans text-pearl antialiased">
        <JsonLd lang={code} />
        <LangProvider initial={code}>{children}</LangProvider>
        {/* page views only: no cookies, no personal data, and it does nothing outside Vercel */}
        <Analytics />
        {/* how fast the page really feels on visitors' phones: loading, layout jumps and tap delay, no personal data */}
        <SpeedInsights />
        <PwaRegister />
        <ErrorReporting />
      </body>
    </html>
  );
}
