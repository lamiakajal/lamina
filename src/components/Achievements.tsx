"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { useT, type Key } from "@/lib/i18n";
import { getLastBadge, getServerLastBadge, subscribeBadges, unlockBadge, earnedBy } from "@/lib/badges";
import { getSeen } from "@/lib/seen";
import { depthAt, store } from "@/lib/store";
import { Medal } from "./DiveLog";

const readQuizBest = () => {
  try {
    return Number(localStorage.getItem("lamina-quiz-best")) || 0;
  } catch {
    return 0;
  }
};

/** Watches the dive and pops up a small card when a badge is earned. */
export default function Achievements() {
  const { t } = useT();
  const last = useSyncExternalStore(subscribeBadges, getLastBadge, getServerLastBadge);
  const [shown, setShown] = useState<number | null>(null);

  useEffect(() => {
    let first = true;
    const check = () => {
      const depth = depthAt(Math.max(store.deepest, store.current));
      for (const id of earnedBy({ depth, seen: getSeen(), quizBest: readQuizBest() })) {
        // the very first look only records what an earlier visit already earned, without a pop-up
        unlockBadge(id, first);
      }
      first = false;
    };
    check();
    const id = window.setInterval(check, 800);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!last) return;
    setShown(last.n);
    const id = window.setTimeout(() => setShown(null), 5500);
    return () => window.clearTimeout(id);
  }, [last]);

  if (!last || shown !== last.n) return null;
  return (
    <div
      key={last.n}
      role="status"
      className="creature-card glass pointer-events-none fixed left-1/2 top-20 z-[40] flex w-[min(22rem,calc(100vw-2rem))] -translate-x-1/2 items-center gap-4 p-4 sm:top-6"
    >
      <Medal on size={44} />
      <div className="min-w-0">
        <p className="eyebrow text-[0.6rem] text-aqua">{t("log.unlocked")}</p>
        <p className="mt-0.5 font-display text-xl leading-tight text-white">{t(`badge.${last.id}` as Key)}</p>
        <p className="text-xs leading-snug text-white/80">{t(`badge.${last.id}.d` as Key)}</p>
      </div>
    </div>
  );
}
