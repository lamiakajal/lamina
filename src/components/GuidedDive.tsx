"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useT, zoneKey } from "@/lib/i18n";
import { useContent } from "@/lib/i18n/content";
import type { ZoneId } from "@/lib/i18n/content/types";
import { sonar } from "@/lib/sound";
import { store } from "@/lib/store";
import { getServerTour, getTour, setTour, subscribeTour } from "@/lib/tour";
import { ZONES } from "@/lib/zones";

const HOLD_MS = 6500; // the least time spent at each layer
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Reads a text aloud in the page's language, if this device has a voice for it. Never a voice of another language. */
const MALE_NAMES = /\b(male|man|daniel|alex|fred|david|mark|guy|ryan|christopher|eric|george|aaron|arthur|oliver|thomas|gordon|rishi|james|jorge|diego|luca|reed|rocko|ravi|hemant|bashkar|tanishaa? male|pradeep|yunyang|yunxi|stefan|conrad|killian|florian|jonas|markus|hans)\b/i;
const FEMALE_NAMES = /\b(female|woman|samantha|karen|zira|hazel|susan|victoria|moira|tessa|fiona|allison|ava|joanna|kendra|kimberly|salli|amy|emma|siri|catherine|martha|nicky|libby|sonia|aria|jenny|michelle|natasha|clara|katja|amala|elsa|isabella|paola|alice|lekha|xiaoxiao|xiaoyi|huihui|yaoyao)\b/i;
const isMale = (v: SpeechSynthesisVoice) => MALE_NAMES.test(v.name) && !FEMALE_NAMES.test(v.name);

/** The voices of this language, with a man's voice first when the device has one (voices carry no gender, so it goes by name). */
function pickVoice(all: SpeechSynthesisVoice[], lang: string): SpeechSynthesisVoice | undefined {
  const same = all.filter((v) => v.lang.toLowerCase().startsWith(lang));
  return same.find(isMale) ?? same.find((v) => !FEMALE_NAMES.test(v.name)) ?? same[0];
}

const VOICE_KEY = "lamina-voice";
function savedVoice(): number {
  try {
    const v = Number(localStorage.getItem(VOICE_KEY));
    if (localStorage.getItem(VOICE_KEY) !== null && Number.isFinite(v)) return clamp(v, 0, 1);
  } catch {
    // storage can be blocked; the voice then starts at full
  }
  return 1;
}

function speak(text: string, lang: string, volume: number, onEnd: () => void): boolean {
  const synth = typeof window !== "undefined" ? window.speechSynthesis : undefined;
  if (!synth) return false;
  const voice = pickVoice(synth.getVoices(), lang);
  if (!voice) return false;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.voice = voice;
  u.lang = voice.lang;
  u.rate = 0.95;
  // a voice that is not known to be male is lowered a little, so the narrator sounds like a man on every device
  u.pitch = isMale(voice) ? 1 : 0.75;
  u.volume = volume;
  u.onend = onEnd;
  u.onerror = onEnd;
  synth.speak(u);
  return true;
}
const stopSpeaking = () => {
  try {
    window.speechSynthesis?.cancel();
  } catch {}
};

/** The guided dive: the page glides down layer by layer, stops at each one, and can read its story aloud. */
export default function GuidedDive() {
  const on = useSyncExternalStore(subscribeTour, getTour, getServerTour);
  return on ? <Tour /> : null;
}

function Tour() {
  const { t, lang } = useT();
  const content = useContent();
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [done, setDone] = useState(false);
  const canSpeak = typeof window !== "undefined" && "speechSynthesis" in window;
  const [narrate, setNarrate] = useState(canSpeak);
  // how loud the reading voice is (0 to 1), remembered; a change is heard from the start of the current layer's story
  const [voice, setVoice] = useState(1);
  const [restart, setRestart] = useState(0);
  const voiceRef = useRef(1);
  voiceRef.current = voice;
  useEffect(() => {
    setVoice(savedVoice());
  }, []);
  const commitVoice = () => {
    try {
      localStorage.setItem(VOICE_KEY, String(voiceRef.current));
    } catch {
      // not remembered, fine
    }
    if (narrateRef.current) setRestart((n) => n + 1);
  };
  const pausedRef = useRef(false);
  const narrateRef = useRef(narrate);
  pausedRef.current = paused;
  narrateRef.current = narrate;

  // voices load a moment after the page; ask early so the first stop can already speak
  useEffect(() => {
    sonar();
    try {
      window.speechSynthesis?.getVoices();
    } catch {}
    return stopSpeaking;
  }, []);

  // anything the visitor does by hand ends the tour: the wheel, a touch, or a key outside the tour's own buttons
  useEffect(() => {
    const stop = () => setTour(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Tab" || e.key === "Shift") return;
      if ((e.target as Element | null)?.closest?.("[data-tour]") && e.key !== "Escape") return;
      stop();
    };
    const onTouch = (e: TouchEvent) => {
      if (!(e.target as Element | null)?.closest?.("[data-tour]")) stop();
    };
    window.addEventListener("wheel", stop, { passive: true });
    window.addEventListener("touchstart", onTouch, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchstart", onTouch);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  // pausing also pauses the voice
  useEffect(() => {
    try {
      if (paused) window.speechSynthesis?.pause();
      else window.speechSynthesis?.resume();
    } catch {}
  }, [paused]);

  // glide to this layer, then stay a while
  useEffect(() => {
    if (done) return;
    const el = document.getElementById(`zone-${i}`);
    if (!el) {
      setDone(true);
      return;
    }
    let cancelled = false;
    let raf = 0;
    let timer = 0;

    const rect = el.getBoundingClientRect();
    const from = window.scrollY;
    const target = Math.max(0, from + rect.top + rect.height / 2 - window.innerHeight / 2);
    const dur = store.reduced ? 0 : clamp(Math.abs(target - from) / 350, 1.5, 8) * 1000;
    let start = performance.now();
    let pausedAt = 0;
    let lost = 0;

    const advance = () => (i + 1 < ZONES.length ? setI(i + 1) : setDone(true));

    const hold = () => {
      const z = content?.zones[ZONES[i].id as ZoneId] ?? ZONES[i];
      // `spoken` stays false while the voice is still talking; with no voice there is nothing to wait for
      let spoken = true;
      if (narrateRef.current) {
        const started = speak(`${z.title}. ${z.kicker}. ${z.body}`, lang, voiceRef.current, () => {
          spoken = true;
        });
        spoken = !started;
      }
      const t0 = performance.now();
      const tick = () => {
        if (cancelled) return;
        if (!pausedRef.current && performance.now() - t0 > HOLD_MS && spoken) return advance();
        timer = window.setTimeout(tick, 250);
      };
      tick();
    };

    const step = (now: number) => {
      if (cancelled) return;
      if (pausedRef.current) {
        if (!pausedAt) pausedAt = now;
        raf = requestAnimationFrame(step);
        return;
      }
      if (pausedAt) {
        lost += now - pausedAt;
        pausedAt = 0;
      }
      const k = dur === 0 ? 1 : Math.min(1, (now - start - lost) / dur);
      const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      window.scrollTo({ top: from + (target - from) * e, behavior: "instant" as ScrollBehavior });
      if (k < 1) raf = requestAnimationFrame(step);
      else hold();
    };
    start = performance.now();
    raf = requestAnimationFrame(step);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      stopSpeaking();
    };
    // the layer number (or a change of voice volume) is the only thing that restarts the glide
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i, done, restart]);

  // at the end, a short goodbye and the tour closes itself
  useEffect(() => {
    if (!done) return;
    const id = window.setTimeout(() => setTour(false), 6000);
    return () => window.clearTimeout(id);
  }, [done]);

  const zone = ZONES[Math.min(i, ZONES.length - 1)];
  const text = content?.zones[zone.id as ZoneId] ?? zone;
  const round =
    "grid h-10 w-10 place-items-center rounded-full border border-white/60 bg-white/10 text-white transition hover:border-aqua hover:bg-white/20";

  return (
    <div
      data-tour
      role="region"
      aria-label={t("tour.label")}
      className="glass pointer-events-auto fixed bottom-4 left-1/2 z-[31] w-[min(34rem,calc(100vw-2rem))] -translate-x-1/2 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:bottom-6"
    >
      <div aria-live="polite">
        {done ? (
          <p className="text-sm text-white">{t("tour.done")}</p>
        ) : (
          <>
            <p className="eyebrow text-[0.62rem] text-aqua">
              {t("tour.step", { n: i + 1, total: ZONES.length })} · {t(zoneKey(zone.id))}
            </p>
            <p className="mt-1 font-display text-xl leading-tight text-white">{text.title}</p>
            <p className="text-sm italic text-white/85">{text.kicker}</p>
          </>
        )}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {!done && (
          <>
            <button type="button" aria-label={paused ? t("tour.play") : t("tour.pause")} aria-pressed={paused} onClick={() => setPaused((p) => !p)} className={round}>
              {paused ? (
                <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden><path d="M3 2v10l9-5z" fill="currentColor" /></svg>
              ) : (
                <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
                  <rect x="2.5" y="2" width="3" height="10" rx="1" fill="currentColor" />
                  <rect x="8.5" y="2" width="3" height="10" rx="1" fill="currentColor" />
                </svg>
              )}
            </button>
            <button
              type="button"
              aria-label={t("tour.next")}
              onClick={() => (i + 1 < ZONES.length ? setI(i + 1) : setDone(true))}
              className={round}
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
                <path d="M3 2.5 9 7l-6 4.5zM11 2.5v9" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" />
              </svg>
            </button>
            {canSpeak && (
              <button
                type="button"
                aria-label={t("tour.narrate")}
                aria-pressed={narrate}
                onClick={() => {
                  if (narrate) stopSpeaking();
                  setNarrate((n) => !n);
                }}
                className={`${round} ${narrate ? "!border-aqua !bg-white/25" : ""}`}
              >
                <svg width="16" height="16" viewBox="0 0 18 18" fill="none" aria-hidden>
                  <path d="M3 7.2h2.6L9.4 4v10L5.6 10.8H3z" fill="currentColor" />
                  <path d="M11.6 6.6a3.4 3.4 0 0 1 0 4.8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                </svg>
              </button>
            )}
            {canSpeak && narrate && (
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={Math.round(voice * 100)}
                aria-label={t("tour.volume")}
                onChange={(e) => setVoice(Number(e.target.value) / 100)}
                onPointerUp={commitVoice}
                onKeyUp={commitVoice}
                className="h-1.5 w-20 cursor-pointer accent-[#6fe3d4] sm:w-28"
              />
            )}
          </>
        )}
        <button
          type="button"
          onClick={() => setTour(false)}
          className="ms-auto rounded-full border border-white/50 px-4 py-2 font-mono text-[0.68rem] uppercase tracking-[0.16em] text-white hover:border-aqua"
        >
          {t("tour.stop")}
        </button>
      </div>
    </div>
  );
}
