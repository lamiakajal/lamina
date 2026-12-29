"use client";

import { useEffect, useRef, useState } from "react";
import { useT } from "@/lib/i18n";
import { isRealAnimal } from "@/lib/badges";
import { makeName, type Row } from "@/lib/leaderboard";
import { getSeen } from "@/lib/seen";
import { depthAt, store } from "@/lib/store";
import Reveal from "./Reveal";

const KEY = "lamina-board"; // { id, name } for this browser
const fmt = new Intl.NumberFormat("en-US");

type Me = { id: string; name: string };

function loadMe(): Me {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (raw && typeof raw.id === "string" && typeof raw.name === "string") return raw;
  } catch {}
  const id = (crypto.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}-0000`).toLowerCase();
  return { id, name: makeName() };
}
function saveMe(me: Me) {
  try {
    localStorage.setItem(KEY, JSON.stringify(me));
  } catch {}
}

/** The top divers, with a button to add your own numbers. The name is made up, never typed. */
export default function Leaderboard() {
  const { t } = useT();
  const box = useRef<HTMLElement>(null);
  const [rows, setRows] = useState<Row[] | null>(null);
  const [enabled, setEnabled] = useState(true);
  const [me, setMe] = useState<Me | null>(null);
  const [state, setState] = useState<"idle" | "busy" | "saved" | "error" | "limit">("idle");

  const load = () =>
    fetch("/api/board")
      .then((r) => r.json())
      .then((d: { enabled?: boolean; rows?: Row[] }) => {
        setEnabled(d.enabled !== false);
        setRows(Array.isArray(d.rows) ? d.rows : []);
      })
      .catch(() => setRows([]));

  // nothing is asked of the server until the section is near the screen
  useEffect(() => {
    setMe(loadMe());
    const el = box.current;
    if (!el || !("IntersectionObserver" in window)) {
      load();
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          load();
        }
      },
      { rootMargin: "400px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const send = async () => {
    if (!me) return;
    setState("busy");
    const quiz = (() => {
      try {
        return Number(localStorage.getItem("lamina-quiz-best")) || 0;
      } catch {
        return 0;
      }
    })();
    try {
      const res = await fetch("/api/board", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: me.id,
          name: me.name,
          animals: getSeen().filter(isRealAnimal).length,
          depth: depthAt(Math.max(store.deepest, store.current)),
          quiz: Math.min(10, quiz),
        }),
      });
      if (res.status === 429) return setState("limit");
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) return setState("error");
      saveMe(me);
      setState("saved");
      load();
    } catch {
      setState("error");
    }
  };

  const reroll = () => {
    if (!me) return;
    const next = { ...me, name: makeName() };
    setMe(next);
    saveMe(next);
    setState("idle");
  };

  return (
    <section ref={box} id="leaderboard" aria-labelledby="board-title" className="relative px-6 py-24 sm:px-14 lg:px-24">
      <div className="mx-auto max-w-5xl">
        <p className="eyebrow text-brass">{t("board.eyebrow")}</p>
        <h2 id="board-title" className="mt-3 font-display text-[clamp(2.2rem,5vw,3.6rem)] leading-tight">
          {t("board.title")}
        </h2>
        <p className="mt-3 max-w-2xl text-pearl/90">{t("board.intro")}</p>
        <p className="mt-1 max-w-2xl text-sm text-pearl/75">{t("board.privacy")}</p>

        {enabled && (
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={!me || state === "busy"}
              onClick={send}
              className="rounded-full bg-aqua px-6 py-3 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#03212a] disabled:opacity-60"
            >
              {t("board.join")}
            </button>
            <button
              type="button"
              disabled={!me}
              onClick={reroll}
              className="rounded-full border border-white/40 px-6 py-3 font-mono text-xs uppercase tracking-[0.16em] hover:border-aqua hover:text-aqua"
            >
              {t("board.rename")}
            </button>
            {me && <span className="text-sm text-pearl/85">{t("board.name", { name: me.name })}</span>}
          </div>
        )}
        <p role="status" className="mt-3 min-h-6 text-sm text-aqua">
          {state === "saved" && t("board.thanks")}
          {state === "error" && <span className="text-pearl">{t("board.error")}</span>}
          {state === "limit" && <span className="text-pearl">{t("board.limit")}</span>}
        </p>

        <Reveal className="glass mt-4 overflow-x-auto p-2">
          {!enabled ? (
            <p className="px-4 py-6 text-pearl/85">{t("board.off")}</p>
          ) : rows && rows.length === 0 ? (
            <p className="px-4 py-6 text-pearl/85">{t("board.empty")}</p>
          ) : (
            <table className="w-full min-w-[28rem] text-start text-sm">
              <caption className="sr-only">{t("board.title")}</caption>
              <thead>
                <tr className="text-pearl/70">
                  <th scope="col" className="px-4 py-2 text-start font-normal">#</th>
                  <th scope="col" className="px-4 py-2 text-start font-normal">{t("board.player")}</th>
                  <th scope="col" className="px-4 py-2 text-end font-normal">{t("board.animals")}</th>
                  <th scope="col" className="px-4 py-2 text-end font-normal">{t("board.depth")}</th>
                  <th scope="col" className="px-4 py-2 text-end font-normal">{t("board.quiz")}</th>
                </tr>
              </thead>
              <tbody>
                {(rows ?? []).map((r, i) => {
                  const mine = me?.name === r.name;
                  return (
                    <tr key={`${r.name}-${i}`} className={mine ? "bg-aqua/15 text-aqua" : ""}>
                      <td className="px-4 py-2.5 font-mono">{i + 1}</td>
                      <td className="px-4 py-2.5">
                        {r.name}
                        {mine && <span className="ms-2 font-mono text-[0.6rem] uppercase tracking-wider">{t("board.you")}</span>}
                      </td>
                      <td className="px-4 py-2.5 text-end">{r.animals}</td>
                      <td className="px-4 py-2.5 text-end" dir="ltr">{fmt.format(r.depth)} m</td>
                      <td className="px-4 py-2.5 text-end">{r.quiz}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </Reveal>
      </div>
    </section>
  );
}
