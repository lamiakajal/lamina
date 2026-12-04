"use client";

import { useState } from "react";
import { useT, zoneKey } from "@/lib/i18n";
import { getSeen } from "@/lib/seen";
import { DEPTH_STOPS, depthAt, store, zoneIndexAt } from "@/lib/store";
import { ZONES } from "@/lib/zones";

const W = 1080;
const H = 1350;

function fontOf(className: string): string {
  const el = document.createElement("span");
  el.className = className;
  document.body.appendChild(el);
  const family = getComputedStyle(el).fontFamily;
  el.remove();
  return family;
}

/** Draws a picture of how far this visitor got and returns it as a PNG. */
async function drawCard(words: { tag: string; down: string; zone: string; met: string }, rtl: boolean): Promise<Blob | null> {
  await document.fonts.ready;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const c = canvas.getContext("2d");
  if (!c) return null;

  const reached = Math.max(store.deepest, store.current);
  const depth = Math.round(depthAt(reached));
  const seen = new Set(getSeen());
  const met = ZONES.reduce((n, z) => n + z.species.filter((s) => seen.has(s.name)).length, 0);
  const total = ZONES.reduce((n, z) => n + z.species.length, 0);
  c.direction = rtl ? "rtl" : "ltr";
  const display = fontOf("font-display");
  const mono = fontOf("font-mono");

  // the water gets darker the further down they went
  const share = Math.min(1, depth / 11000);
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#0b6f8a");
  g.addColorStop(0.35 + 0.1 * (1 - share), "#07384d");
  g.addColorStop(1, share > 0.5 ? "#01040a" : "#03121c");
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);

  // a depth ruler down the left with a marker at the depth reached
  const top = 150;
  const bottom = H - 150;
  const ruler = 96;
  c.strokeStyle = "rgba(255,255,255,0.35)";
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(ruler, top);
  c.lineTo(ruler, bottom);
  c.stroke();
  c.font = `22px ${mono}`;
  c.fillStyle = "rgba(255,255,255,0.6)";
  c.textBaseline = "middle";
  // spaced like the dive itself: every layer gets the same height
  DEPTH_STOPS.forEach((m, i) => {
    const y = top + (i / ZONES.length) * (bottom - top);
    c.beginPath();
    c.moveTo(ruler - 12, y);
    c.lineTo(ruler + 12, y);
    c.stroke();
    c.fillText(`${m.toLocaleString("en-US")} m`, ruler + 26, y);
  });
  const my = top + (Math.min(ZONES.length, reached) / ZONES.length) * (bottom - top);
  c.fillStyle = "#6fe3d4";
  c.shadowColor = "rgba(111,227,212,0.9)";
  c.shadowBlur = 24;
  c.beginPath();
  c.arc(ruler, my, 14, 0, Math.PI * 2);
  c.fill();
  c.shadowBlur = 0;

  // the words, on the right
  const x = 380;
  c.textBaseline = "alphabetic";
  c.fillStyle = "#6fe3d4";
  c.font = `26px ${mono}`;
  c.fillText(words.tag, x, 250);
  c.fillStyle = "#ffffff";
  c.font = `190px ${display}`;
  c.fillText(depth.toLocaleString("en-US"), x, 620);
  c.font = `64px ${display}`;
  c.fillText(words.down, x, 700);
  c.fillStyle = "rgba(255,255,255,0.85)";
  c.font = `38px ${display}`;
  c.fillText(words.zone, x, 800);
  c.font = `26px ${mono}`;
  c.fillStyle = "rgba(255,255,255,0.7)";
  c.fillText(words.met.replace("{met}", String(met)).replace("{total}", String(total)), x, 860);

  c.fillStyle = "rgba(255,255,255,0.55)";
  c.font = `24px ${mono}`;
  c.fillText(window.location.host, x, H - 100);

  return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
}

/** Makes a picture of the dive so far and shares it, or saves it where sharing is not available. */
export default function ShareDive() {
  const { t, lang } = useT();
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  const share = async () => {
    setBusy(true);
    setNote("");
    try {
      const reached = Math.max(store.deepest, store.current);
      const blob = await drawCard(
        {
          tag: t("share.card.tag"),
          down: t("share.card.down"),
          zone: t(zoneKey(ZONES[zoneIndexAt(reached)].id)),
          met: t("share.card.met", { met: "{met}", total: "{total}" }),
        },
        lang === "ar" || lang === "ur",
      );
      if (!blob) throw new Error("no canvas");
      const file = new File([blob], "my-lamina-dive.png", { type: "image/png" });
      const text = t("share.message");
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], text, url: window.location.origin });
        setNote(t("share.shared"));
      } else {
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = file.name;
        a.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 2000);
        setNote(t("share.saved"));
      }
    } catch (err) {
      // closing the share sheet is not an error
      if (!(err instanceof DOMException && err.name === "AbortError")) setNote(t("share.fail"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-10 border-t border-pearl/20 pt-8">
      <p className="eyebrow text-brass">{t("share.eyebrow")}</p>
      <p className="mt-3 max-w-xl text-pearl/90">{t("share.text")}</p>
      <div className="mt-5 flex flex-wrap items-center gap-4">
        <button
          type="button"
          onClick={share}
          disabled={busy}
          className="rounded-full border border-white/60 px-6 py-3 font-mono text-xs uppercase tracking-[0.18em] text-pearl transition hover:bg-white/15 disabled:opacity-50"
        >
          {busy ? t("share.making") : t("share.button")}
        </button>
        <p className="font-mono text-xs text-pearl/80" role="status">
          {note}
        </p>
      </div>
    </div>
  );
}
