// Page title and description for search results and link previews, one pair per language.
import { SITE } from "@/lib/site";
import type { LangCode } from "./lang";

export const META: Record<LangCode, { title: string; description: string }> = {
  en: { title: SITE.title, description: SITE.description },
  bn: {
    title: "Lamina: লামিয়া কাজলের তৈরি সমুদ্রের গভীরে ইন্টারঅ্যাকটিভ যাত্রা",
    description:
      "রোদ-ঝলমলে সমুদ্রপৃষ্ঠ থেকে ১১,০০০ মিটার গভীরে স্ক্রল করে নামুন। সমুদ্রের পাঁচটি স্তর নিয়ে একটি ইমারসিভ ৩ডি কনসেপ্ট সাইট, তৈরি করেছেন লামিয়া কাজল।",
  },
  zh: {
    title: "Lamina：Lamia Kajal 打造的互动海洋下潜之旅",
    description: "从阳光明媚的海面一路滚动，下潜到 11,000 米深处。一个沉浸式 3D 概念网站，带你认识海洋的五个层带，由 Lamia Kajal 制作。",
  },
  ar: {
    title: "Lamina: رحلة تفاعلية إلى أعماق المحيط من تصميم Lamia Kajal",
    description:
      "مرِّر من سطح البحر المشمس حتى عمق 11,000 متر. موقع مفاهيمي ثلاثي الأبعاد غامر عن طبقات المحيط الخمس، من تصميم Lamia Kajal.",
  },
  ur: {
    title: "Lamina: Lamia Kajal کی بنائی ہوئی سمندر کی گہرائی میں انٹرایکٹو سیر",
    description:
      "دھوپ بھری سطحِ سمندر سے 11,000 میٹر کی گہرائی تک اسکرول کریں۔ سمندر کی پانچ تہوں پر ایک عمیق تھری ڈی کانسیپٹ سائٹ، جسے Lamia Kajal نے بنایا ہے۔",
  },
  it: {
    title: "Lamina: una discesa interattiva negli abissi, di Lamia Kajal",
    description:
      "Scorri dalla superficie illuminata dal sole fino a 11.000 metri di profondità. Un sito concept 3D immersivo sui cinque strati dell'oceano, di Lamia Kajal.",
  },
  de: {
    title: "Lamina: ein interaktiver Abstieg in den Ozean von Lamia Kajal",
    description:
      "Scrolle von der sonnigen Oberfläche bis in 11.000 Meter Tiefe. Eine immersive 3D-Konzeptseite über die fünf Schichten des Ozeans von Lamia Kajal.",
  },
};
