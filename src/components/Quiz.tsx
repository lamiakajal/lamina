"use client";

import { useEffect, useRef, useState } from "react";
import { useT, zoneKey } from "@/lib/i18n";
import { useSpeciesText } from "@/lib/i18n/content";
import { hasCreature } from "@/lib/media";
import { ZONES, type Species } from "@/lib/zones";
import { Medal } from "./DiveLog";
import Reveal from "./Reveal";

const ROUNDS = 5;
const BEST_KEY = "lamina-quiz-best";

type Entry = Species & { zoneIndex: number };
type Question = { kind: "layer" | "animal"; answer: Entry; choices: Entry[] };

const shuffle = <T,>(list: T[]): T[] => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

// only animals that have a picture, so every question can show one
const WITH_PICTURE: Entry[] = ZONES.flatMap((z, zoneIndex) => z.species.filter((s) => s.file && hasCreature(s.file)).map((s) => ({ ...s, zoneIndex })));
// an animal listed in two layers would have two right answers, so it is left out
const POOL: Entry[] = WITH_PICTURE.filter((s) => WITH_PICTURE.filter((o) => o.name === s.name).length === 1);

function makeRound(): Question[] {
  const picked = shuffle(POOL).slice(0, ROUNDS);
  return picked.map((answer, i) => {
    const kind = i % 2 === 0 ? "layer" : "animal";
    // other animals from a different layer make fairer wrong answers
    const others = shuffle(POOL.filter((s) => s.name !== answer.name && s.zoneIndex !== answer.zoneIndex)).slice(0, 3);
    return { kind, answer, choices: kind === "animal" ? shuffle([answer, ...others]) : [] };
  });
}

function readBest(): number {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0;
  }
}

/** Five questions about the animals in the field guide. Nothing is stored except the best score. */
export default function Quiz() {
  const { t } = useT();
  const tr = useSpeciesText();
  const [round, setRound] = useState<Question[] | null>(null);
  const [step, setStep] = useState(0);
  const [score, setScore] = useState(0);
  // right or wrong for each question, shown as dots at the end
  const [marks, setMarks] = useState<boolean[]>([]);
  const [picked, setPicked] = useState<string | null>(null);
  const [best, setBest] = useState(0);
  const feedback = useRef<HTMLParagraphElement>(null);
  const nextBtn = useRef<HTMLButtonElement>(null);

  const start = () => {
    setRound(makeRound());
    setStep(0);
    setScore(0);
    setMarks([]);
    setPicked(null);
    setBest(readBest());
  };

  const finished = round !== null && step >= ROUNDS;
  const q = round && !finished ? round[step] : null;

  const answer = (key: string, right: boolean) => {
    if (picked !== null) return;
    setPicked(key);
    if (right) setScore((s) => s + 1);
    setMarks((m) => [...m, right]);
    // the feedback line is announced, so keep it in view on small screens
    window.setTimeout(() => feedback.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }), 50);
  };

  // once an answer is in, keyboard focus moves to "next" instead of being lost on a disabled button
  useEffect(() => {
    if (picked !== null) nextBtn.current?.focus({ preventScroll: true });
  }, [picked]);

  const next = () => {
    const done = step + 1 >= ROUNDS;
    if (done) {
      const high = Math.max(best, score);
      setBest(high);
      try {
        localStorage.setItem(BEST_KEY, String(high));
      } catch {}
    }
    setStep((n) => n + 1);
    setPicked(null);
  };

  const option =
    "w-full rounded-2xl border px-4 py-3 text-start text-sm transition sm:text-base disabled:cursor-default";
  const style = (key: string, right: boolean) => {
    if (picked === null) return `${option} border-white/30 text-pearl hover:border-white/70 hover:bg-white/10`;
    if (right) return `${option} border-aqua bg-aqua/20 text-white`;
    if (key === picked) return `${option} border-rose-300 bg-rose-300/15 text-white`;
    return `${option} border-white/15 text-pearl/75`;
  };

  return (
    <section id="quiz" aria-labelledby="quiz-title" className="relative px-6 py-24 sm:px-14 lg:px-24">
      <div className="mx-auto max-w-3xl">
        <Reveal className="text-shadow">
          <p className="eyebrow text-brass">{t("quiz.eyebrow")}</p>
          <h2 id="quiz-title" className="mt-5 font-display text-[clamp(2.2rem,5vw,3.6rem)] leading-[1.06]">
            {t("quiz.title")}
          </h2>
        </Reveal>

        <div className="glass mt-10 p-5 sm:p-8">
          {!round && (
            <div>
              <p className="max-w-xl text-pearl/92">{t("quiz.intro")}</p>
              <button type="button" onClick={start} className="mt-6 rounded-full border border-white/60 px-6 py-3 font-mono text-xs uppercase tracking-[0.18em] text-pearl transition hover:bg-white/15">
                {t("quiz.start")}
              </button>
            </div>
          )}

          {q && (
            <div>
              <p className="eyebrow text-[0.65rem] text-pearl/80">{t("quiz.progress", { n: step + 1, total: ROUNDS })}</p>
              <p className="mt-3 font-display text-2xl leading-snug sm:text-3xl">
                {q.kind === "layer" ? t("quiz.q.layer") : t("quiz.q.animal")}
              </p>

              <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-center">
                {q.kind === "layer" ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/creatures/${q.answer.file}.webp`} alt="" width={800} height={600} decoding="async" className="h-36 w-full max-w-[14rem] object-contain" />
                    <p className="font-display text-2xl">{tr(q.answer).name}</p>
                  </>
                ) : (
                  <p className="max-w-xl leading-relaxed text-pearl/92">{tr(q.answer).note}</p>
                )}
              </div>

              <ul className="mt-6 grid gap-3 sm:grid-cols-2" aria-label={t("quiz.options")}>
                {q.kind === "layer"
                  ? ZONES.map((z, i) => {
                      const right = i === q.answer.zoneIndex;
                      return (
                        <li key={z.id}>
                          <button type="button" disabled={picked !== null} onClick={() => answer(z.id, right)} className={style(z.id, right)}>
                            {t(zoneKey(z.id))}
                          </button>
                        </li>
                      );
                    })
                  : q.choices.map((c) => {
                      const right = c.name === q.answer.name;
                      return (
                        <li key={c.name}>
                          <button type="button" disabled={picked !== null} onClick={() => answer(c.name, right)} className={style(c.name, right)}>
                            {tr(c).name}
                          </button>
                        </li>
                      );
                    })}
              </ul>

              <p ref={feedback} role="status" className="mt-5 min-h-[1.5rem] text-sm text-pearl/95">
                {picked !== null &&
                  (picked === (q.kind === "layer" ? ZONES[q.answer.zoneIndex].id : q.answer.name)
                    ? t("quiz.right")
                    : q.kind === "layer"
                      ? t("quiz.wrongLayer", { zone: t(zoneKey(ZONES[q.answer.zoneIndex].id)) })
                      : t("quiz.wrongAnimal", { name: tr(q.answer).name }))}
              </p>

              {picked !== null && (
                <button ref={nextBtn} type="button" onClick={next} className="mt-3 rounded-full border border-aqua px-6 py-2.5 font-mono text-xs uppercase tracking-[0.18em] text-aqua transition hover:bg-aqua/15">
                  {step + 1 >= ROUNDS ? t("quiz.finish") : t("quiz.next")}
                </button>
              )}
            </div>
          )}

          {finished && (
            <div role="status">
              <div className="flex items-center gap-4">
                <Medal on={score >= 4} size={64} />
                <p className="font-display text-4xl">{t("quiz.score", { a: score, b: ROUNDS })}</p>
              </div>
              <ul className="mt-4 flex gap-2" aria-hidden>
                {marks.map((ok, i) => (
                  <li
                    key={i}
                    className={`quiz-dot h-3.5 w-3.5 rounded-full ${ok ? "bg-aqua shadow-[0_0_12px_rgba(111,227,212,0.8)]" : "bg-rose-300/70"}`}
                    style={{ animationDelay: `${i * 110}ms` }}
                  />
                ))}
              </ul>
              <p className="mt-3 text-pearl/92">{score >= 4 ? t("quiz.v.high") : score >= 2 ? t("quiz.v.mid") : t("quiz.v.low")}</p>
              <p className="mt-2 font-mono text-xs text-pearl/80">{t("quiz.best", { a: best, b: ROUNDS })}</p>
              <button type="button" onClick={start} className="mt-6 rounded-full border border-white/60 px-6 py-3 font-mono text-xs uppercase tracking-[0.18em] text-pearl transition hover:bg-white/15">
                {t("quiz.again")}
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
