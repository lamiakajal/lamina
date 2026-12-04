"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useT } from "@/lib/i18n";
import { getServerSnapshot, getSnapshot, initSound, setEnabled, subscribe, unlock } from "@/lib/sound";

/** Speaker button. Sound is on by default; this mutes it and remembers the choice. */
export default function SoundToggle({ className = "", hint = true }: { className?: string; hint?: boolean }) {
  const { t } = useT();
  const { enabled, running } = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  useEffect(() => {
    initSound();
  }, []);

  const waiting = enabled && !running; // the browser is still waiting for a tap

  return (
    <div className="relative">
      {hint && waiting && (
        <span
          aria-hidden
          className="glow-text pointer-events-none absolute right-full top-1/2 mr-3 hidden -translate-y-1/2 whitespace-nowrap rounded-full border border-white/50 bg-white/10 px-3 py-1.5 font-mono text-[0.68rem] uppercase tracking-[0.18em] backdrop-blur-sm sm:block"
        >
          {t("sound.hint")}
        </span>
      )}
      <button
        type="button"
        aria-label={enabled ? t("sound.mute") : t("sound.unmute")}
        aria-pressed={enabled}
        onClick={() => {
          if (waiting) unlock();
          else setEnabled(!enabled);
        }}
        className={className}
      >
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
          <path d="M3 7.2h2.6L9.4 4v10L5.6 10.8H3z" fill="currentColor" />
          {enabled ? (
            <>
              <path d="M11.6 6.6a3.4 3.4 0 0 1 0 4.8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              <path d="M13.4 4.7a6 6 0 0 1 0 8.6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" opacity={waiting ? 0.35 : 1} />
            </>
          ) : (
            <path d="M12 6.6l4 4.8M16 6.6l-4 4.8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          )}
        </svg>
      </button>
    </div>
  );
}
