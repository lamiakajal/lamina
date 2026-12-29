"use client";

import { useSyncExternalStore } from "react";
import { useT, type Key } from "@/lib/i18n";
import { BADGES, getBadges, getServerBadges, subscribeBadges } from "@/lib/badges";
import CertificateButton from "./CertificateButton";
import Reveal from "./Reveal";

/** A round medal: bright when earned, a grey outline with a lock when not. */
export function Medal({ on, size = 56 }: { on: boolean; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 56 56" fill="none" aria-hidden className="shrink-0">
      <circle cx="28" cy="28" r="25" fill={on ? "#0f3a4d" : "none"} stroke={on ? "#6fe3d4" : "currentColor"} strokeOpacity={on ? 1 : 0.35} strokeWidth="2" />
      {on ? (
        <>
          <path d="M10 20q9-6 18 0t18 0" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" opacity=".95" />
          <path d="M16 29h24" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" opacity=".6" />
          <path d="M21 36h14" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" opacity=".35" />
          <circle cx="40" cy="14" r="2.6" fill="#e8c27a" />
        </>
      ) : (
        <>
          <rect x="19" y="26" width="18" height="13" rx="3" stroke="currentColor" strokeOpacity=".5" strokeWidth="2" />
          <path d="M23 26v-4a5 5 0 0 1 10 0v4" stroke="currentColor" strokeOpacity=".5" strokeWidth="2" />
        </>
      )}
    </svg>
  );
}

/** Every badge, earned or not, kept in this browser. */
export default function DiveLog() {
  const { t } = useT();
  const got = useSyncExternalStore(subscribeBadges, getBadges, getServerBadges);
  const count = BADGES.filter((b) => got[b.id]).length;

  return (
    <section id="dive-log" aria-labelledby="log-title" className="relative px-6 py-24 sm:px-14 lg:px-24">
      <div className="mx-auto max-w-5xl">
        <p className="eyebrow text-brass">{t("log.eyebrow")}</p>
        <h2 id="log-title" className="mt-3 font-display text-[clamp(2.2rem,5vw,3.6rem)] leading-tight">
          {t("log.title")}
        </h2>
        <p className="mt-3 text-pearl/90" aria-live="polite">
          {t("log.count", { n: count, total: BADGES.length })}
        </p>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {BADGES.map((b, i) => {
            const on = !!got[b.id];
            return (
              <li key={b.id}>
                <Reveal delay={(i % 3) * 80} className={`glass flex h-full items-center gap-4 p-4 ${on ? "" : "text-pearl/75"}`}>
                  <Medal on={on} />
                  <div className="min-w-0">
                    <p className={`font-medium ${on ? "text-white" : "text-pearl/85"}`}>{t(`badge.${b.id}` as Key)}</p>
                    <p className="text-sm leading-snug text-pearl/85">{t(`badge.${b.id}.d` as Key)}</p>
                    <p className="sr-only">{on ? t("log.unlocked") : t("log.locked")}</p>
                  </div>
                </Reveal>
              </li>
            );
          })}
        </ul>
        <CertificateButton />
        <p className="mt-6 text-xs text-pearl/75">{t("log.note")}</p>
      </div>
    </section>
  );
}
