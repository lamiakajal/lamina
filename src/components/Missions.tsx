"use client";

import { useSyncExternalStore } from "react";
import { useT, zoneKey, type Key } from "@/lib/i18n";
import { getMissionState, getServerMissionState, subscribeMissions } from "@/lib/missionStore";
import { missionsFor, progress, type Mission } from "@/lib/missions";
import { getSeen, getServerSeen, subscribeSeen } from "@/lib/seen";
import { ZONES } from "@/lib/zones";

const fmt = new Intl.NumberFormat("en-US");

/** The words for one mission, in the visitor's language. Shared by the list and the pop-up. */
export function useMissionText() {
  const { t } = useT();
  return (m: Mission): string => {
    if (m.id === "meet") return t("mission.meet", { n: m.target });
    if (m.id === "depth") return t("mission.depth", { n: fmt.format(m.target) });
    return t("mission.zone", { zone: t(zoneKey(ZONES[m.zone ?? 0].id)) });
  };
}

/** Today's three goals with a bar for each. Fed by MissionTracker, which watches the dive. */
export default function Missions() {
  const { t } = useT();
  const text = useMissionText();
  const state = useSyncExternalStore(subscribeMissions, getMissionState, getServerMissionState);
  const seen = useSyncExternalStore(subscribeSeen, getSeen, getServerSeen);
  const list = state ? missionsFor(state.day) : [];
  const rows = state ? list.map((m) => ({ m, p: progress(m, state, seen) })) : [];
  const all = rows.length > 0 && rows.every((r) => r.p.done);

  return (
    <div className="glass mt-6 min-h-[9rem] p-6 md:col-span-2">
      <p className="eyebrow text-[0.62rem] text-aqua">{t("mission.title")}</p>
      {state && (
        <>
          <ul className="mt-4 grid gap-5 md:grid-cols-3">
            {rows.map(({ m, p }) => (
              <li key={m.id}>
                <p className={`text-sm leading-snug ${p.done ? "text-aqua" : "text-pearl"}`}>
                  <span aria-hidden>{p.done ? "✓ " : ""}</span>
                  {text(m)}
                </p>
                <div
                  role="progressbar"
                  aria-label={text(m)}
                  aria-valuemin={0}
                  aria-valuemax={p.target}
                  aria-valuenow={p.value}
                  className="mt-2 h-2 rounded-full bg-white/10"
                >
                  <div className="h-2 rounded-full bg-aqua transition-[width] duration-500" style={{ width: `${(p.value / p.target) * 100}%` }} />
                </div>
                <p className="mt-1 text-xs text-pearl/70">{p.done ? t("mission.done" as Key) : t("mission.progress", { v: fmt.format(p.value), n: fmt.format(p.target) })}</p>
              </li>
            ))}
          </ul>
          {all && <p className="mt-4 text-sm text-pearl/85">{t("mission.all")}</p>}
        </>
      )}
    </div>
  );
}
