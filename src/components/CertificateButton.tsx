"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { useT, type Key } from "@/lib/i18n";
import { LANGS } from "@/lib/i18n/lang";
import { getBadges, getServerBadges, isRealAnimal, subscribeBadges } from "@/lib/badges";
import { cleanName, certificateFacts, drawCertificate } from "@/lib/certificate";
import { getSeen, getServerSeen, subscribeSeen } from "@/lib/seen";
import { SITE } from "@/lib/site";

const NAME_KEY = "lamina-diver-name";

/** A name field and a button that draws the visitor's certificate and saves it as a PNG. Nothing leaves the browser. */
export default function CertificateButton() {
  const { t, lang } = useT();
  const got = useSyncExternalStore(subscribeBadges, getBadges, getServerBadges);
  const seen = useSyncExternalStore(subscribeSeen, getSeen, getServerSeen);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    try {
      setName(localStorage.getItem(NAME_KEY) ?? "");
    } catch {
      // storage can be blocked; the name is then just not remembered
    }
  }, []);

  const make = () => {
    const facts = certificateFacts(got, seen.filter(isRealAnimal).length);
    const who = cleanName(name) || t("cert.anon");
    const dir = LANGS.find((l) => l.code === lang)?.dir ?? "ltr";
    const canvas = document.createElement("canvas");
    setBusy(true);
    const draw = () => {
      const ok = drawCertificate(canvas, {
        title: t("cert.title"),
        awarded: t("cert.awarded"),
        name: who,
        deepestLabel: t("cert.deepest"),
        deepest: facts.deepest ? t(`badge.${facts.deepest}` as Key) : t("cert.none"),
        animalsLabel: t("cert.animals"),
        animals: `${facts.animals} / ${facts.animalTotal}`,
        badgesLabel: t("cert.badges"),
        badges: `${facts.badges} / ${facts.badgeTotal}`,
        date: new Date().toLocaleDateString(lang, { year: "numeric", month: "long", day: "numeric" }),
        site: SITE.url.replace(/^https?:\/\//, ""),
        dir,
      });
      if (!ok) return setBusy(false);
      canvas.toBlob((blob) => {
        setBusy(false);
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "lamina-dive-certificate.png";
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 4000);
      }, "image/png");
    };
    // the site's own font may still be loading; draw when it is ready, or anyway after a moment
    const fonts = document.fonts;
    if (fonts?.ready) void Promise.race([fonts.ready, new Promise((r) => window.setTimeout(r, 1200))]).then(draw);
    else draw();
  };

  return (
    <div className="mt-8 flex flex-wrap items-end gap-3">
      <label className="block text-sm text-pearl/90">
        <span className="mb-1 block">{t("cert.name")}</span>
        <input
          type="text"
          value={name}
          maxLength={40}
          onChange={(e) => {
            setName(e.target.value);
            try {
              localStorage.setItem(NAME_KEY, cleanName(e.target.value));
            } catch {
              // not remembered, fine
            }
          }}
          className="w-64 rounded-full border border-white/40 bg-white/10 px-4 py-2.5 text-white placeholder:text-white/50"
        />
      </label>
      <button
        type="button"
        onClick={make}
        disabled={busy}
        className="rounded-full border border-aqua bg-aqua px-6 py-3 text-sm font-semibold tracking-wide text-[#03212a] transition hover:bg-[#bff7ef] disabled:opacity-60"
      >
        {t("cert.button")}
      </button>
    </div>
  );
}
