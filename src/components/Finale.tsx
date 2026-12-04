"use client";

import { useT } from "@/lib/i18n";
import JoinForm from "./JoinForm";
import Reveal from "./Reveal";
import ShareDive from "./ShareDive";

export default function Finale() {
  const { t, rich } = useT();
  return (
    <section
      id="finale"
      aria-labelledby="finale-title"
      className="relative flex min-h-screen items-center justify-center px-6 py-28 sm:px-14"
    >
      <Reveal className="glass w-full max-w-2xl p-7 text-shadow sm:p-12">
        <p className="eyebrow text-brass">{t("finale.eyebrow")}</p>
        <h2 id="finale-title" className="mt-5 font-display text-[clamp(2.8rem,7vw,5.5rem)] leading-[1.02]">
          {rich("finale.title", (x, i) => (
            <em key={i} className="text-aqua">
              {x}
            </em>
          ))}
        </h2>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-pearl/92">
          {t("finale.text")}
        </p>
        <div className="mt-10">
          <JoinForm />
        </div>
        <ShareDive />
      </Reveal>
    </section>
  );
}
