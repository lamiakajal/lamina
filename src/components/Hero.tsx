import { SITE } from "@/lib/site";
import WaveMark from "./WaveMark";

export default function Hero() {
  return (
    <header className="relative flex min-h-svh items-end px-6 pb-20 pt-32 sm:px-14 sm:pb-28 lg:px-24">
      <div className="max-w-5xl text-shadow">
        <p className="eyebrow text-brass">An ocean descent · 0 to 11,000 m</p>
        <h1 className="mt-5 font-display text-[clamp(5rem,17vw,14rem)] leading-[0.86] tracking-tight">
          <WaveMark />
        </h1>
        <p className="mt-8 max-w-xl text-lg leading-relaxed text-pearl sm:text-xl">
          Everything the ocean keeps beneath its surface. One scroll, five layers, and eleven thousand metres of water,
          light and life.
        </p>
        <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
          <a
            href="#intro"
            className="group inline-flex items-center gap-3 rounded-full border border-white/70 bg-white/10 px-6 py-3 text-sm tracking-wide backdrop-blur-sm transition hover:border-aqua hover:bg-white/20 hover:shadow-[0_0_20px_rgba(111,227,212,0.5)]"
          >
            Begin the descent
            <span aria-hidden className="transition group-hover:translate-y-0.5">↓</span>
          </a>
          <p className="eyebrow text-[0.65rem] text-pearl/80">Click the water to drop food. The little fish follow your cursor.</p>
        </div>
        <p className="eyebrow mt-16 text-[0.65rem] text-pearl/75">A concept by {SITE.author.name}</p>
      </div>
    </header>
  );
}
