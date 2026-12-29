"use client";

import { useEffect, useState } from "react";
import { useT } from "@/lib/i18n";

// the browser's own install event is not in the standard typings
type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

/** Shows "Install the app" only when the browser says the site can be installed, and nowhere else. */
export default function InstallButton({ className = "" }: { className?: string }) {
  const { t } = useT();
  const [ev, setEv] = useState<InstallEvent | null>(null);

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault(); // keep it for our own button
      setEv(e as InstallEvent);
    };
    const onDone = () => setEv(null);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onDone);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onDone);
    };
  }, []);

  if (!ev) return null;
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        ev.prompt().catch(() => {});
        ev.userChoice.finally(() => setEv(null)).catch(() => {});
      }}
    >
      {t("pwa.install")}
    </button>
  );
}
