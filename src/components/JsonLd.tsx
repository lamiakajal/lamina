import { SITE } from "@/lib/site";
import { pathFor, type LangCode } from "@/lib/i18n/lang";
import { META } from "@/lib/i18n/meta";

/** Structured data that ties the site to its author, so search engines can connect the two. */
export default function JsonLd({ lang }: { lang: LangCode }) {
  const { title, description } = META[lang];
  const pageUrl = lang === "en" ? SITE.url : `${SITE.url}${pathFor(lang)}`;
  const personId = `${SITE.author.url}/#person`;

  const graph = [
    {
      "@type": "Person",
      "@id": personId,
      name: SITE.author.name,
      url: SITE.author.url,
      jobTitle: SITE.author.jobTitle,
      sameAs: SITE.author.sameAs,
    },
    {
      "@type": "WebSite",
      "@id": `${SITE.url}/#website`,
      url: SITE.url,
      name: SITE.name,
      description,
      inLanguage: lang,
      author: { "@id": personId },
      publisher: { "@id": personId },
    },
    {
      "@type": "CreativeWork",
      "@id": `${pageUrl}/#work`,
      name: title,
      url: pageUrl,
      description,
      inLanguage: lang,
      keywords: SITE.keywords.join(", "),
      author: { "@id": personId },
      isPartOf: { "@id": `${SITE.url}/#website` },
    },
  ];

  const json = JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
