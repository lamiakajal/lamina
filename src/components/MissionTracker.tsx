"use client";

import { useEffect, useRef, useState } from "react";
import { useT } from "@/lib/i18n";
import { touchMissions } from "@/lib/missionStore";
import { missionsFor, progress, type MissionId } from "@/lib/missions";
import { getSeen } from "@/lib/seen";
import { depthAt, store } from "@/lib/store";
import { useMissionText } from "./Missions";

/** Watches the dive once a second, keeps today's progress, and says so when a mission is done. */
export default function MissionTracker() {
  const { t } = useT();
  const text = useMissionText();
  const done = useRef<Set<MissionId> | null>(null); // null until the first look, which only records what is already done
  const [toast, setToast] = useState<{ id: number; label: string } | null>(null);
  const textRef = useRef(text);
  textRef.current = text;

  useEffect(() => {
    let n = 0;
    const tick = () => {
      const seen = getSeen();
      const state = touchMissions(seen, depthAt(Math.max(store.deepest, store.current)));
      const list = missionsFor(state.day);
      const now = new Set(list.filter((m) => progress(m, state, seen).done).map((m) => m.id));
      if (done.current) {
        for (const m of list) if (now.has(m.id) && !done.current.has(m.id)) setToast({ id: ++n, label: textRef.current(m) });
      }
      done.current = now;
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 5000);
    return () => window.clearTimeout(id);
  }, [toast]);

  if (!toast) return null;
  return (
    <div
      key={toast.id}
      role="status"
      className="creature-card glass pointer-events-none fixed left-1/2 top-36 z-[40] w-[min(22rem,calc(100vw-2rem))] -translate-x-1/2 p-4 sm:top-24"
    >
      <p className="eyebrow text-[0.6rem] text-aqua">{t("mission.done")}</p>
      <p className="mt-0.5 font-display text-xl leading-tight text-white">{toast.label}</p>
    </div>
  );
}
