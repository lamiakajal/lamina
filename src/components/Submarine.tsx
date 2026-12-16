"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useT } from "@/lib/i18n";
import { findAt, setPicked, type Hit } from "@/lib/pick";
import { unlockBadge } from "@/lib/badges";
import { markSeen } from "@/lib/seen";
import { pop, shutter } from "@/lib/sound";
import { BY_FILE } from "@/lib/speciesByFile";
import { getServerSub, getSub, subscribeSub } from "@/lib/sub";
import { depthAt, pressureAt, store } from "@/lib/store";

// where the boat and the pool of light sit, as a share of the screen height
const SUB_Y = 0.68;
const SPOT_Y = 0.4;
const DARK = "1 6 10";
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Submarine mode: the sea goes dark, you steer a small boat and a lamp, and photograph what the light finds. */
export default function Submarine() {
  const on = useSyncExternalStore(subscribeSub, getSub, getServerSub);
  return on ? <Cockpit /> : null;
}

function Cockpit() {
  const { t } = useT();
  const darkRef = useRef<HTMLDivElement>(null);
  const boatRef = useRef<HTMLDivElement>(null);
  const beamRef = useRef<HTMLDivElement>(null);
  const batRef = useRef<HTMLDivElement>(null);
  const presRef = useRef<HTMLSpanElement>(null);
  const sim = useRef({ x: 0, vx: 0, battery: 1 });
  const held = useRef({ kl: false, kr: false, bl: false, br: false });
  const lampRef = useRef(true);
  const [lampOn, setLampOn] = useState(true);
  const [shots, setShots] = useState<string[]>([]);
  const [flash, setFlash] = useState(0);
  const [msg, setMsg] = useState("");
  const [help, setHelp] = useState(true);

  // climbing in earns the first submarine badge
  useEffect(() => {
    unlockBadge("captain");
  }, []);

  // short messages fade on their own
  useEffect(() => {
    if (!msg) return;
    const id = window.setTimeout(() => setMsg(""), 2400);
    return () => window.clearTimeout(id);
  }, [msg]);
  useEffect(() => {
    const id = window.setTimeout(() => setHelp(false), 8000);
    return () => window.clearTimeout(id);
  }, []);

  const toggleLamp = () => {
    if (!lampRef.current && sim.current.battery < 0.15) {
      setMsg(t("sub.low"));
      return;
    }
    lampRef.current = !lampRef.current;
    setLampOn(lampRef.current);
  };

  const snap = () => {
    if (!lampRef.current) {
      setMsg(t("sub.dark"));
      return;
    }
    const w = window.innerWidth;
    const h = window.innerHeight;
    const cx = (sim.current.x * 0.5 + 0.5) * w;
    const cy = SPOT_Y * h;
    const r = Math.min(w, h) * 0.13;
    // look at the middle of the light and a ring around it, take the nearest animal
    let best: Hit | null = null;
    for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = ((cx + dx * r) / w) * 2 - 1;
      const ny = -(((cy + dy * r) / h) * 2 - 1);
      const hit = findAt(nx, ny);
      if (hit && (!best || hit.depth < best.depth)) best = hit;
    }
    shutter();
    setFlash((n) => n + 1);
    const found = best ? BY_FILE.get((best as Hit).file) : undefined;
    if (best && found) {
      pop();
      setPicked((best as Hit).file, cx, cy);
      markSeen(found.name);
      unlockBadge("photographer");
      setShots((prev) => (prev.includes((best as Hit).file) ? prev : [...prev, (best as Hit).file]));
    } else {
      setMsg(t("sub.none"));
    }
  };
  const snapRef = useRef(snap);
  snapRef.current = snap;
  const lampToggleRef = useRef(toggleLamp);
  lampToggleRef.current = toggleLamp;

  // keys: arrows or A / D steer, L is the lamp, C is the camera
  useEffect(() => {
    const typing = (e: KeyboardEvent) => /^(INPUT|TEXTAREA|SELECT)$/.test((e.target as Element | null)?.tagName ?? "");
    const set = (e: KeyboardEvent, down: boolean) => {
      if (e.ctrlKey || e.metaKey || e.altKey || typing(e)) return;
      if (e.code === "ArrowLeft" || e.code === "KeyA") held.current.kl = down;
      else if (e.code === "ArrowRight" || e.code === "KeyD") held.current.kr = down;
      else if (down && !e.repeat && e.code === "KeyL") lampToggleRef.current();
      else if (down && !e.repeat && e.code === "KeyC") snapRef.current();
    };
    const onDown = (e: KeyboardEvent) => set(e, true);
    const onUp = (e: KeyboardEvent) => set(e, false);
    const release = () => {
      held.current = { kl: false, kr: false, bl: false, br: false };
    };
    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    window.addEventListener("blur", release);
    return () => {
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
      window.removeEventListener("blur", release);
    };
  }, []);

  // the loop: steering, battery, and moving the dark layer with the lamp
  useEffect(() => {
    const dark = darkRef.current;
    let raf = 0;
    let last = performance.now();
    let clock = 0;
    let frame = 0;

    const size = () => {
      if (!dark) return;
      const big = 2 * (window.innerWidth + window.innerHeight);
      dark.style.width = dark.style.height = `${big}px`;
    };
    size();
    window.addEventListener("resize", size);

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      clock += dt;
      frame++;
      const s = sim.current;
      const w = window.innerWidth;
      const h = window.innerHeight;

      const hd = held.current;
      const input = (hd.kr || hd.br ? 1 : 0) - (hd.kl || hd.bl ? 1 : 0);
      s.vx += input * 3.4 * dt;
      s.vx *= Math.pow(0.05, dt);
      s.x += s.vx * dt;
      if (Math.abs(s.x) > 0.88) {
        s.x = Math.sign(s.x) * 0.88;
        s.vx = 0;
      }

      // the lamp drains the battery, darkness refills it
      if (lampRef.current) {
        s.battery = Math.max(0, s.battery - dt / 90);
        if (s.battery <= 0) {
          lampRef.current = false;
          setLampOn(false);
          setMsg(t("sub.low"));
        }
      } else s.battery = Math.min(1, s.battery + dt / 30);

      const px = (s.x * 0.5 + 0.5) * w;
      const depth = depthAt(store.current);
      const shade = 0.34 + 0.44 * Math.min(1, depth / 1200);
      const flicker = !store.reduced && lampRef.current && s.battery < 0.2 && Math.sin(clock * 37) > 0.55 ? 0.6 : 1;
      const power = lampRef.current ? (0.55 + 0.45 * Math.min(1, s.battery * 3)) * flicker : 0.1;

      if (dark) {
        dark.style.opacity = String(lampRef.current ? shade : Math.min(0.9, shade + 0.12));
        dark.style.transform = `translate3d(${px}px, ${SPOT_Y * h}px, 0) translate(-50%, -50%) scale(${power})`;
      }
      if (boatRef.current) {
        boatRef.current.style.transform = `translate3d(${px - 46}px, ${SUB_Y * h - 28}px, 0) rotate(${(s.vx * 7).toFixed(2)}deg)`;
      }
      if (beamRef.current) {
        const len = (SUB_Y - SPOT_Y) * h;
        beamRef.current.style.height = `${len}px`;
        beamRef.current.style.opacity = lampRef.current ? String(0.55 * power) : "0";
        beamRef.current.style.transform = `translate3d(${px - 70}px, ${SPOT_Y * h}px, 0)`;
      }
      if (batRef.current) {
        batRef.current.style.transform = `scaleX(${s.battery})`;
        batRef.current.style.backgroundColor = s.battery < 0.2 ? "#fda4af" : "#6fe3d4";
      }
      if (frame % 6 === 0 && presRef.current) presRef.current.textContent = String(Math.round(pressureAt(depth)));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", size);
    };
    // the loop reads everything it needs from refs; t only words one message
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const round =
    "pointer-events-auto grid h-11 w-11 touch-none select-none place-items-center rounded-full border border-white/60 bg-white/10 text-white backdrop-blur-sm transition active:scale-95 hover:border-aqua hover:bg-white/20";
  const hold = (key: "bl" | "br") => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      held.current[key] = true;
    },
    onPointerUp: () => {
      held.current[key] = false;
    },
    onPointerCancel: () => {
      held.current[key] = false;
    },
  });

  return (
    <>
      {/* the dark sea, with a hole where the lamp shines */}
      <div aria-hidden className="pointer-events-none fixed inset-0 z-[15] overflow-hidden">
        <div
          ref={darkRef}
          className="absolute left-0 top-0 will-change-[transform,opacity]"
          style={{
            background: `radial-gradient(circle closest-side, rgb(${DARK} / 0) 0%, rgb(${DARK} / 0) 46%, rgb(${DARK} / 0.55) 76%, rgb(${DARK} / 1) 100%)`,
          }}
        />
      </div>

      {/* the boat and its beam */}
      <div aria-hidden className="pointer-events-none fixed inset-0 z-[21]">
        <div
          ref={beamRef}
          className="absolute left-0 top-0 w-[140px] opacity-0"
          style={{
            background: "linear-gradient(to top, rgba(255,247,200,0.75), rgba(255,247,200,0))",
            clipPath: "polygon(42% 100%, 58% 100%, 100% 0, 0 0)",
          }}
        />
        <div ref={boatRef} className="absolute left-0 top-0 h-14 w-[92px]">
          <svg className="sub-bob" viewBox="0 0 92 56" width="92" height="56" fill="none">
            <path d="M40 8h14l3 8H37z" fill="#16384a" stroke="#8fe3f0" strokeWidth="1.5" />
            <rect x="44" y="1" width="3" height="8" fill="#8fe3f0" />
            <ellipse cx="44" cy="34" rx="38" ry="17" fill="#e8b93c" stroke="#fff3c4" strokeWidth="1.5" />
            <ellipse cx="44" cy="40" rx="38" ry="11" fill="#c89a22" opacity="0.55" />
            <circle cx="28" cy="32" r="5.5" fill="#0b2a3a" stroke="#fff3c4" strokeWidth="1.5" />
            <circle cx="46" cy="32" r="5.5" fill="#0b2a3a" stroke="#fff3c4" strokeWidth="1.5" />
            <circle cx="64" cy="32" r="5.5" fill="#0b2a3a" stroke="#fff3c4" strokeWidth="1.5" />
            <path d="M4 34 0 26v16z" fill="#c89a22" />
            <circle cx="43" cy="14" r="2.2" fill={lampOn ? "#fff7c8" : "#46606e"} />
          </svg>
        </div>
      </div>

      {/* camera flash */}
      {flash > 0 && <div key={flash} aria-hidden className="sub-flash pointer-events-none fixed inset-0 z-[26] bg-white" />}

      {/* gauges and buttons */}
      <div className="pointer-events-none fixed bottom-4 start-4 z-[31] flex flex-col gap-3 pb-[env(safe-area-inset-bottom)] sm:bottom-6 sm:start-6">
        {(msg || help) && (
          <p className="glass pointer-events-none max-w-[17rem] px-4 py-2.5 text-xs leading-snug text-white/95">{msg || t("sub.help")}</p>
        )}
        <div className="glass pointer-events-none w-56 p-3 font-mono text-[0.68rem] uppercase tracking-[0.12em] text-white">
          <div className="flex items-center justify-between gap-3">
            <span>{t("sub.battery")}</span>
            <span className="h-2 w-28 overflow-hidden rounded-full bg-white/20" role="img" aria-label={t("sub.battery")}>
              <span ref={batRef} className="block h-full origin-left rounded-full bg-aqua" />
            </span>
          </div>
          <div className="mt-2 flex items-center justify-between">
            <span>{t("sub.pressure")}</span>
            <span>
              <span ref={presRef}>1</span> {t("hud.atm")}
            </span>
          </div>
          <div className="mt-2 flex items-center justify-between">
            <span>{t("sub.photos", { n: shots.length })}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" aria-label={t("sub.left")} className={round} {...hold("bl")}>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
              <path d="M11 3 5 9l6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button type="button" aria-label={t("sub.right")} className={round} {...hold("br")}>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
              <path d="m7 3 6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button
            type="button"
            aria-label={t("sub.lamp")}
            aria-pressed={lampOn}
            onClick={toggleLamp}
            className={`${round} ${lampOn ? "!border-aqua !bg-white/25" : ""}`}
          >
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
              <path d="M6.5 14.5h5M7 12.5h4M9 1.8a4.6 4.6 0 0 0-2.6 8.4c.4.3.6.8.6 1.3v1h4v-1c0-.5.2-1 .6-1.3A4.6 4.6 0 0 0 9 1.8Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button type="button" aria-label={t("sub.camera")} onClick={snap} className={round}>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
              <path d="M2 5.5h3l1.2-2h5.6L13 5.5h3v9H2z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
              <circle cx="9" cy="10" r="2.8" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </button>
        </div>
      </div>

      {/* what screen readers hear: messages and the photo count */}
      <p className="sr-only" aria-live="polite">
        {msg}
      </p>
    </>
  );
}
