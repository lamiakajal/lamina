"use client";

import { useSyncExternalStore } from "react";
import { useT } from "@/lib/i18n";
import { getServerSub, getSub, setSub, subscribeSub } from "@/lib/sub";
import { sonar } from "@/lib/sound";

/** Round button that climbs into the submarine, or out of it again. */
export default function SubmarineToggle({ className = "" }: { className?: string }) {
  const { t } = useT();
  const on = useSyncExternalStore(subscribeSub, getSub, getServerSub);

  return (
    <button
      type="button"
      aria-label={on ? t("sub.off") : t("sub.on")}
      aria-pressed={on}
      onClick={() => {
        sonar();
        setSub(!on);
      }}
      className={`${className} ${on ? "!bg-white/30 !border-aqua shadow-[0_0_18px_rgba(111,227,212,0.8)]" : ""}`}
    >
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
        <path
          d="M3 11.5c0-2.2 1.9-4 4.3-4h5.4c2.4 0 4.3 1.8 4.3 4s-1.9 4-4.3 4H7.3c-2.4 0-4.3-1.8-4.3-4Z"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <path d="M8 7.5V5h3.5v2.5M10.5 5V3.5h2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="9.9" cy="11.5" r="1.2" fill="currentColor" />
        <path d="M16.5 9.5 18 8.5v6l-1.5-1" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}
