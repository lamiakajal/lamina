"use client";

import { useEffect, useMemo, useSyncExternalStore } from "react";
import { useT, zoneKey } from "@/lib/i18n";
import { useSpeciesText } from "@/lib/i18n/content";
import { markSeen } from "@/lib/seen";
import { findAt, getPicked, getServerPicked, setPicked, subscribePick } from "@/lib/pick";
import { LEGENDS, ZONES, type Species } from "@/lib/zones";

const INTERACTIVE = "a, button, input, textarea, select, label, summary, [role='button']";
const SHOW_MS = 6500;

type Info = Species & { zoneId: string; legend: boolean };

/** Tap an animal in the water and a small card names it. */
export default function CreatureCard() {
  const { t } = useT();
  const tr = useSpeciesText();
  const picked = useSyncExternalStore(subscribePick, getPicked, getServerPicked);

  const byFile = useMemo(() => {
    const map = new Map<string, Info>();
    for (const z of ZONES) {
      for (const s of z.species) if (s.file && !map.has(s.file)) map.set(s.file, { ...s, zoneId: z.id, legend: false });
    }
    for (const s of LEGENDS) if (s.file) map.set(s.file, { ...s, zoneId: "", legend: true });
    return map;
  }, []);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if ((e.target as Element | null)?.closest?.(INTERACTIVE)) return;
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -((e.clientY / window.innerHeight) * 2 - 1);
      const hit = findAt(nx, ny);
      const found = hit ? byFile.get(hit.file) : undefined;
      if (hit && found) {
        setPicked(hit.file, e.clientX, e.clientY);
        markSeen(found.name);
      } else setPicked(null);
    };
    window.addEventListener("click", onClick);
    return () => window.removeEventListener("click", onClick);
  }, [byFile]);

  // the card leaves by itself, and when the page scrolls far away from it
  useEffect(() => {
    if (!picked) return;
    const timer = window.setTimeout(() => setPicked(null), SHOW_MS);
    const y0 = window.scrollY;
    const onScroll = () => {
      if (Math.abs(window.scrollY - y0) > window.innerHeight * 0.6) setPicked(null);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
    };
  }, [picked]);

  const base = picked ? byFile.get(picked.file) : undefined;
  const info = base ? tr(base) : undefined;
  if (!picked || !info) return null;

  // keep the card on screen: above the tap on phones, beside it on wide screens
  const w = typeof window === "undefined" ? 360 : window.innerWidth;
  const h = typeof window === "undefined" ? 640 : window.innerHeight;
  const cardW = Math.min(300, w - 24);
  const left = Math.min(Math.max(12, picked.x - cardW / 2), w - cardW - 12);
  const below = picked.y < h * 0.45;
  const top = below ? Math.min(picked.y + 28, h - 190) : Math.max(12, picked.y - 178);

  return (
    <div
      key={picked.id}
      role="status"
      className="creature-card glass pointer-events-none fixed z-[25] p-4 text-left"
      style={{ left, top, width: cardW }}
    >
      <p className="eyebrow text-[0.6rem] text-aqua">{info.legend ? t("card.legend") : t(zoneKey(info.zoneId))}</p>
      <p className="mt-1 font-display text-2xl leading-tight text-white">{info.name}</p>
      <p className="font-mono text-[0.68rem] italic text-white/70">{info.latin}</p>
      <p className="mt-2 text-sm leading-snug text-white/90">{info.note}</p>
    </div>
  );
}
