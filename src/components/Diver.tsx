"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useT, type Key } from "@/lib/i18n";
import { findAt, setPicked, type Hit } from "@/lib/pick";
import { unlockBadge } from "@/lib/badges";
import { markSeen } from "@/lib/seen";
import { pop } from "@/lib/sound";
import { BY_FILE } from "@/lib/speciesByFile";
import { getRide, getServerRide, subscribeSub } from "@/lib/sub";
import { getServerTour, getTour, subscribeTour } from "@/lib/tour";
import { stepAir, suitAt, type Suit } from "@/lib/diver";
import { depthAt, pressureAt, store } from "@/lib/store";
import { DIVER_MODELS } from "@/lib/diverModelList";
import { DIVER_PHOTOS } from "@/lib/diverPhotos";
import { pose } from "@/lib/diverPose";
import { useLowPower } from "@/lib/power";
import DiverFigure from "./DiverFigure";

// the real model loads only when someone actually becomes a diver
const DiverModel = dynamic(() => import("./DiverModel"), { ssr: false });
const DiverPhoto = dynamic(() => import("./DiverPhoto"), { ssr: false });

const DARK = "1 6 10";
// how far up and down the diver may swim, as a share of the screen height
const Y_MIN = 0.22;
const Y_MAX = 0.8;
// the head leans at most this far from upright (radians) and the body turns this far to show its side
const MAX_LEAN = 2.2;
const SIDE_TURN = 0.9; // three-quarter view: the face stays visible while the legs and arms show

/** Diver mode: a person in a suit swims through the dark water with a torch. Tap or inspect an animal to read about it. */
export default function Diver() {
  const ride = useSyncExternalStore(subscribeSub, getRide, getServerRide);
  if (ride === "photo") return <Swimmer mode="photo" woman={false} />;
  if (ride === "male" || ride === "female") return <Swimmer mode="3d" woman={ride === "female"} />;
  return null;
}

// how close (px) the diver must get to an animal to catch up with it
const CATCH = 70;
// the search for animals looks at this grid of screen points
const COLS = 10;
const ROWS = 6;

function Swimmer({ mode, woman }: { mode: "photo" | "3d"; woman: boolean }) {
  const { t } = useT();
  const darkRef = useRef<HTMLDivElement>(null);
  const figRef = useRef<HTMLDivElement>(null);
  const faceRef = useRef<HTMLDivElement>(null);
  const airRef = useRef<HTMLDivElement>(null);
  const presRef = useRef<HTMLSpanElement>(null);
  const depthRef = useRef<HTMLSpanElement>(null);
  const sim = useRef({ x: 0, y: 0.5, vx: 0, vy: 0, face: 1, air: 1, empty: false });
  const held = useRef({ l: false, r: false, u: false, d: false, b: false });
  // chase mode: the diver picks an animal, swims up to it, then goes for the next one
  const tour = useSyncExternalStore(subscribeTour, getTour, getServerTour);
  const [chaseOn, setChaseOn] = useState(false);
  const chaseRef = useRef(false);
  chaseRef.current = chaseOn || tour;
  const prey = useRef<{ file: string; x: number; y: number } | null>(null);
  const recent = useRef(new Map<string, number>());
  const lampRef = useRef(true);
  // where a tap sent the diver (screen pixels), and how it is turned and which way the scroll is moving
  const target = useRef<{ x: number; y: number } | null>(null);
  const nav = useRef({ theta: 0, yaw: 0, heading: 0, sign: 1, dd: 0, last: null as number | null });
  const suitRef = useRef<Suit>(suitAt(depthAt(store.current)));
  const [suit, setSuit] = useState<Suit>(suitRef.current);
  // a real 3D model, when there is one for this diver and the device is not in light mode
  const cfg = mode === "3d" ? DIVER_MODELS[woman ? "female" : "male"] : null;
  const low = useLowPower();
  // the picture diver is light, so it also stands in for the 3D man on slow devices
  const photo = mode === "photo" || (low && !woman) ? DIVER_PHOTOS.male : null;
  const [photoView, setPhotoView] = useState<"wait" | "ready" | "failed">("wait");
  const wantPhoto = !!photo && photoView !== "failed";
  const photoOn = wantPhoto && photoView === "ready";
  const onPhotoReady = useCallback(() => setPhotoView("ready"), []);
  const onPhotoFail = useCallback(() => setPhotoView("failed"), []);
  const wantModel = !!cfg && !low && !wantPhoto;
  const [view, setView] = useState<"wait" | "ready" | "failed">("wait");
  const modelOn = wantModel && view === "ready";
  const modelRef = useRef(false);
  modelRef.current = wantModel || wantPhoto;
  const onReady = useCallback(() => setView("ready"), []);
  const onFail = useCallback(() => setView("failed"), []);
  const [lampOn, setLampOn] = useState(true);
  const [met, setMet] = useState<string[]>([]);
  const [msg, setMsg] = useState("");
  const [help, setHelp] = useState(true);

  useEffect(() => {
    unlockBadge("diver");
  }, []);
  useEffect(() => {
    if (!msg) return;
    const id = window.setTimeout(() => setMsg(""), 2600);
    return () => window.clearTimeout(id);
  }, [msg]);
  useEffect(() => {
    const id = window.setTimeout(() => setHelp(false), 9000);
    return () => window.clearTimeout(id);
  }, []);

  const toggleLamp = () => {
    lampRef.current = !lampRef.current;
    setLampOn(lampRef.current);
  };

  const inspect = () => {
    if (sim.current.empty) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const s = sim.current;
    // the torch points the way the diver faces
    const cx = ((s.x * 0.5 + 0.5) + s.face * 0.05) * w;
    const cy = s.y * h;
    const r = Math.min(w, h) * 0.12;
    let best: Hit | null = null;
    for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = ((cx + dx * r) / w) * 2 - 1;
      const ny = -(((cy + dy * r) / h) * 2 - 1);
      const hit = findAt(nx, ny);
      if (hit && (!best || hit.depth < best.depth)) best = hit;
    }
    const file = best ? (best as Hit).file : "";
    const found = file ? BY_FILE.get(file) : undefined;
    if (found) {
      pop();
      setPicked(file, cx, cy);
      markSeen(found.name);
      setMet((prev) => (prev.includes(file) ? prev : [...prev, file]));
    } else {
      setMsg(t("diver.none"));
    }
  };
  const inspectRef = useRef(inspect);
  inspectRef.current = inspect;
  const lampToggleRef = useRef(toggleLamp);
  lampToggleRef.current = toggleLamp;
  const sayRef = useRef(setMsg);
  const tRef = useRef(t);
  tRef.current = t;

  // keys: A / D or the side arrows swim sideways, W / S up and down, L torch, E inspect.
  // Up and down arrows are left alone so the page can still scroll with them.
  useEffect(() => {
    const typing = (e: KeyboardEvent) => /^(INPUT|TEXTAREA|SELECT)$/.test((e.target as Element | null)?.tagName ?? "");
    const set = (e: KeyboardEvent, down: boolean) => {
      if (e.ctrlKey || e.metaKey || e.altKey || typing(e)) return;
      if (e.key === "Shift") held.current.b = down;
      else if (e.code === "ArrowLeft" || e.code === "KeyA") held.current.l = down;
      else if (e.code === "ArrowRight" || e.code === "KeyD") held.current.r = down;
      else if (e.code === "KeyW") held.current.u = down;
      else if (e.code === "KeyS") held.current.d = down;
      else if (down && !e.repeat && e.code === "KeyL") lampToggleRef.current();
      else if (down && !e.repeat && e.code === "KeyE") inspectRef.current();
      else if (down && !e.repeat && e.code === "KeyC") setChaseOn((c) => !c);
    };
    const onDown = (e: KeyboardEvent) => set(e, true);
    const onUp = (e: KeyboardEvent) => set(e, false);
    const release = () => {
      held.current = { l: false, r: false, u: false, d: false, b: false };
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

  // the water answers to a mouse or a finger: a tap sends the diver there, and a mouse held down keeps it following the pointer.
  // Buttons, links and cards are left alone, and a finger that drags is scrolling the page, so it is not a command.
  useEffect(() => {
    let down: { x: number; y: number; mouse: boolean } | null = null;
    const free = (el: Element | null) => !!el && !el.closest("button, a, input, textarea, select, label, .glass, [role='dialog']");
    const go = (x: number, y: number) => {
      target.current = { x, y };
      prey.current = null;
      setChaseOn(false);
    };
    const onDown = (e: PointerEvent) => {
      if (e.button > 0 || !free(e.target as Element | null)) return;
      down = { x: e.clientX, y: e.clientY, mouse: e.pointerType === "mouse" };
      if (down.mouse) go(e.clientX, e.clientY);
    };
    const onMove = (e: PointerEvent) => {
      if (down?.mouse && e.buttons & 1) go(e.clientX, e.clientY);
    };
    const onUp = (e: PointerEvent) => {
      if (down && !down.mouse && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 12) go(e.clientX, e.clientY);
      down = null;
    };
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, []);

  // catching up with an animal: a short sound, its name, and it counts as met
  const catchRef = useRef((file: string) => {
    void file;
  });
  catchRef.current = (file: string) => {
    const found = BY_FILE.get(file);
    recent.current.set(file, performance.now() + 25000);
    if (!found) return;
    pop();
    markSeen(found.name);
    setMet((prev) => (prev.includes(file) ? prev : [...prev, file]));
    setMsg(found.name);
  };

  // the loop: swimming, air, the suit, and moving the dark layer with the torch
  useEffect(() => {
    const dark = darkRef.current;
    let raf = 0;
    let last = performance.now();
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
      frame++;
      const s = sim.current;
      const w = window.innerWidth;
      const h = window.innerHeight;
      const hd = held.current;

      // how fast the page is being scrolled down (+) or back up (-), in metres of depth per second
      const depth = depthAt(store.current);
      const n = nav.current;
      if (n.last !== null) n.dd += ((depth - n.last) / Math.max(dt, 0.001) - n.dd) * Math.min(1, dt * 6);
      n.last = depth;
      const diving = n.dd > 8;
      const rising = n.dd < -8;

      const keyed = hd.l || hd.r || hd.u || hd.d;
      if (keyed) {
        target.current = null;
        prey.current = null;
      }
      // chase: look over the screen for animals, go for the nearest one that was not caught lately
      if (chaseRef.current && !s.empty && !keyed) {
        const px0 = (s.x * 0.5 + 0.5) * w;
        const py0 = s.y * h;
        if (frame % 10 === 0 || !prey.current) {
          const seen = new Map<string, { x: number; y: number; n: number }>();
          for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c < COLS; c++) {
              const sx = ((c + 0.5) / COLS) * w;
              const sy = (Y_MIN - 0.04 + ((r + 0.5) / ROWS) * (Y_MAX - Y_MIN + 0.08)) * h;
              const hit = findAt((sx / w) * 2 - 1, -((sy / h) * 2 - 1));
              if (!hit) continue;
              const e = seen.get(hit.file) ?? { x: 0, y: 0, n: 0 };
              e.x += sx;
              e.y += sy;
              e.n++;
              seen.set(hit.file, e);
            }
          }
          const nowMs = performance.now();
          let best: { file: string; x: number; y: number } | null = null;
          let bestD = Infinity;
          seen.forEach((e, file) => {
            if ((recent.current.get(file) ?? 0) > nowMs) return;
            const x = e.x / e.n;
            const y = e.y / e.n;
            const d = Math.hypot(x - px0, y - py0);
            if (d < bestD) {
              bestD = d;
              best = { file, x, y };
            }
          });
          const keep: { file: string; x: number; y: number } | null = prey.current;
          const kept = keep ? seen.get(keep.file) : undefined;
          if (keep && kept) prey.current = { file: keep.file, x: kept.x / kept.n, y: kept.y / kept.n };
          else prey.current = best;
          // nothing in sight: wander to a new spot now and then
          if (!prey.current && frame % 90 === 0) {
            target.current = { x: (0.12 + Math.random() * 0.76) * w, y: (Y_MIN + Math.random() * (Y_MAX - Y_MIN)) * h };
          }
        }
        const pr: { file: string; x: number; y: number } | null = prey.current;
        if (pr) {
          target.current = { x: pr.x, y: pr.y };
          if (Math.hypot(pr.x - px0, pr.y - py0) < CATCH) {
            catchRef.current(pr.file);
            prey.current = null;
            target.current = null;
          }
        }
      }
      // out of air: no steering, the diver floats up a little until the tank has some air again
      let ix = s.empty ? 0 : (hd.r ? 1 : 0) - (hd.l ? 1 : 0);
      let iy = s.empty ? -0.25 : (hd.d ? 1 : 0) - (hd.u ? 1 : 0);
      const tg = s.empty ? null : target.current;
      if (!s.empty && !keyed) {
        if (tg) {
          const tx = (tg.x / w) * 2 - 1;
          const ty = Math.min(Y_MAX, Math.max(Y_MIN, tg.y / h));
          if (Math.hypot((tx - s.x) * 0.5 * w, (ty - s.y) * h) < 46) target.current = null;
          else {
            ix = Math.max(-1, Math.min(1, (tx - s.x) * 5));
            iy = Math.max(-1, Math.min(1, (ty - s.y) * 5));
          }
        } else {
          // while the page scrolls the diver sinks a little lower, and rises a little when it scrolls back
          const rest = diving ? 0.64 : rising ? 0.36 : 0.5;
          iy = Math.max(-0.6, Math.min(0.6, (rest - s.y) * 3));
        }
      }
      const moving = keyed || !!tg || diving || rising;
      const boost = hd.b && !s.empty;
      const sp = boost ? 1.9 : 1;
      s.vx += ix * 3.4 * sp * dt;
      s.vy += iy * 1.7 * sp * dt;
      s.vx *= Math.pow(0.05, dt);
      s.vy *= Math.pow(0.05, dt);
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      if (Math.abs(s.x) > 0.86) {
        s.x = Math.sign(s.x) * 0.86;
        s.vx = 0;
      }
      if (s.y < Y_MIN || s.y > Y_MAX) {
        s.y = Math.min(Y_MAX, Math.max(Y_MIN, s.y));
        s.vy = 0;
      }
      if (ix !== 0) s.face = ix > 0 ? 1 : -1;

      // body direction: floating looks straight at the viewer; swimming leans the head the way it goes
      const dx = s.vx * 0.5 * w;
      const dy = s.vy * h + (diving ? 240 : rising ? -240 : 0);
      const swim = !s.empty && Math.hypot(dx, dy) > 70;
      if (Math.abs(dx) > 25) n.sign = dx > 0 ? 1 : -1;
      let thetaGoal = 0;
      let yawGoal = 0;
      if (swim) {
        const raw = Math.atan2(dx, -dy);
        thetaGoal = Math.abs(dx) < 25 ? n.sign * Math.min(Math.abs(raw), MAX_LEAN) : Math.max(-MAX_LEAN, Math.min(MAX_LEAN, raw));
        yawGoal = n.sign * SIDE_TURN;
      }
      n.theta += (thetaGoal - n.theta) * Math.min(1, dt * 5);
      n.yaw += (yawGoal - n.yaw) * Math.min(1, dt * 5);
      // the picture divers tip their head up or down with the way they swim, at most about 55 degrees
      const headGoal = swim ? Math.max(-0.95, Math.min(0.95, Math.atan2(dy, Math.max(Math.abs(dx), 60)))) : 0;
      n.heading += (headGoal - n.heading) * Math.min(1, dt * 4);
      pose.theta = n.theta;
      pose.yaw = n.yaw;
      pose.heading = n.heading;
      pose.swim = swim;
      pose.boost = boost && swim;

      const su = suitAt(depth);
      if (su !== suitRef.current) {
        suitRef.current = su;
        setSuit(su);
        // the real model has its own gear, so the suit message belongs to the drawn diver only
        if (!modelRef.current) sayRef.current(tRef.current(su === "pressure" ? "diver.suitOn" : "diver.suitOff"));
      }

      const was = s.empty;
      const air = stepAir(s.air, s.empty, su, moving, boost ? dt * 1.8 : dt);
      s.air = air.air;
      s.empty = air.empty;
      if (s.empty && !was) sayRef.current(tRef.current("diver.low"));

      const px = (s.x * 0.5 + 0.5) * w;
      const py = s.y * h;
      const lx = px + s.face * 0.05 * w;
      const shade = 0.34 + 0.44 * Math.min(1, depth / 1200);
      const lamp = lampRef.current;
      if (dark) {
        dark.style.opacity = String(lamp ? shade : Math.min(0.9, shade + 0.12));
        dark.style.transform = `translate3d(${lx}px, ${py}px, 0) translate(-50%, -50%) scale(${lamp ? 1 : 0.1})`;
      }
      const bob = store.reduced ? 0 : Math.sin(now / 700) * 3;
      pose.px = px;
      pose.py = py + bob;
      pose.face = s.face >= 0 ? 1 : -1;
      pose.vy = s.vy;
      pose.moving = moving;
      if (figRef.current) {
        figRef.current.style.transform = `translate3d(${px - 65}px, ${py - 35 + bob}px, 0)`;
        figRef.current.classList.toggle("diver-fast", moving);
      }
      if (faceRef.current) {
        faceRef.current.style.transform = `rotate(${(s.vy * 10).toFixed(1)}deg) scaleX(${s.face})`;
      }
      if (airRef.current) {
        airRef.current.style.transform = `scaleX(${s.air})`;
        airRef.current.style.backgroundColor = s.air < 0.2 ? "#fda4af" : "#6fe3d4";
      }
      if (frame % 6 === 0) {
        if (presRef.current) presRef.current.textContent = String(Math.round(pressureAt(depth)));
        if (depthRef.current) depthRef.current.textContent = String(Math.round(depth));
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", size);
    };
  }, []);

  const round =
    "pointer-events-auto grid h-11 w-11 touch-none select-none place-items-center rounded-full border border-white/60 bg-white/10 text-white backdrop-blur-sm transition active:scale-95 hover:border-aqua hover:bg-white/20";
  const hold = (key: "l" | "r" | "u" | "d" | "b") => ({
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
  const arrow = (d: string) => (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
      <path d={d} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );

  return (
    <>
      {/* the dark sea, with a hole where the torch shines */}
      <div aria-hidden className="pointer-events-none fixed inset-0 z-[15] overflow-hidden">
        <div
          ref={darkRef}
          className="absolute left-0 top-0 will-change-[transform,opacity]"
          style={{
            background: `radial-gradient(circle closest-side, rgb(${DARK} / 0) 0%, rgb(${DARK} / 0) 46%, rgb(${DARK} / 0.55) 76%, rgb(${DARK} / 1) 100%)`,
          }}
        />
      </div>

      {/* the picture diver */}
      {wantPhoto && photo && <DiverPhoto cfg={photo} onReady={onPhotoReady} onFail={onPhotoFail} />}

      {/* the real 3D diver, if there is one */}
      {wantModel && view !== "failed" && cfg && <DiverModel cfg={cfg} onReady={onReady} onFail={onFail} />}

      {/* the drawn diver: used when there is no model, while it loads, or if it fails */}
      <div aria-hidden className={`pointer-events-none fixed inset-0 z-[21] ${modelOn || photoOn ? "hidden" : ""}`}>
        <div ref={figRef} className="absolute left-0 top-0 h-[70px] w-[130px]">
          <div ref={faceRef} className="h-full w-full">
            <DiverFigure suit={suit} woman={woman} lamp={lampOn} />
          </div>
        </div>
      </div>

      {/* gauges and buttons */}
      <div className="pointer-events-none fixed bottom-4 start-4 z-[31] flex max-w-[calc(100vw-2rem)] flex-col gap-3 pb-[env(safe-area-inset-bottom)] sm:bottom-6 sm:start-6">
        {(msg || help) && (
          <p className="glass pointer-events-none max-w-[19rem] px-4 py-2.5 text-xs leading-snug text-white/95">{msg || t("diver.help")}</p>
        )}
        <div className="glass pointer-events-none w-60 p-3 font-mono text-[0.68rem] uppercase tracking-[0.12em] text-white">
          <div className="flex items-center justify-between gap-3">
            <span>{t("diver.air")}</span>
            <span className="h-2 w-28 overflow-hidden rounded-full bg-white/20" role="img" aria-label={t("diver.air")}>
              <span ref={airRef} className="block h-full origin-left rounded-full bg-aqua" />
            </span>
          </div>
          {!modelOn && !photoOn && (
            <div className="mt-2 flex items-center justify-between">
              <span>{t("diver.suit")}</span>
              <span>{t(suit === "pressure" ? "diver.pressure" : "diver.wet")}</span>
            </div>
          )}
          <div className="mt-2 flex items-center justify-between">
            <span>
              <span ref={depthRef}>0</span> m
            </span>
            <span>
              <span ref={presRef}>1</span> {t("hud.atm")}
            </span>
          </div>
          <div className="mt-2">{t("diver.met", { n: met.length })}</div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" aria-label={t("sub.left")} className={round} {...hold("l")}>
            {arrow("M11 3 5 9l6 6")}
          </button>
          <button type="button" aria-label={t("sub.right")} className={round} {...hold("r")}>
            {arrow("m7 3 6 6-6 6")}
          </button>
          <button type="button" aria-label={t("diver.up")} className={round} {...hold("u")}>
            {arrow("M3 11l6-6 6 6")}
          </button>
          <button type="button" aria-label={t("diver.down")} className={round} {...hold("d")}>
            {arrow("M3 7l6 6 6-6")}
          </button>
          <button
            type="button"
            aria-label={t("diver.light")}
            aria-pressed={lampOn}
            onClick={toggleLamp}
            className={`${round} ${lampOn ? "!border-aqua !bg-white/25" : ""}`}
          >
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
              <path d="M6.5 14.5h5M7 12.5h4M9 1.8a4.6 4.6 0 0 0-2.6 8.4c.4.3.6.8.6 1.3v1h4v-1c0-.5.2-1 .6-1.3A4.6 4.6 0 0 0 9 1.8Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button
            type="button"
            aria-label={t("diver.chase")}
            aria-pressed={chaseOn}
            onClick={() => setChaseOn((c) => !c)}
            className={`${round} ${chaseOn || tour ? "!border-aqua !bg-white/25" : ""}`}
          >
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
              <circle cx="9" cy="9" r="5.6" stroke="currentColor" strokeWidth="1.5" />
              <circle cx="9" cy="9" r="1.6" fill="currentColor" />
              <path d="M9 1.5v3M9 13.5v3M1.5 9h3M13.5 9h3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
          <button type="button" aria-label={t("diver.boost")} className={round} {...hold("b")}>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
              <path d="M10 1.8 4 10h4.2L7.6 16.2 14 7.6H9.8z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
            </svg>
          </button>
          <button type="button" aria-label={t("diver.inspect")} onClick={inspect} className={round}>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
              <circle cx="7.5" cy="7.5" r="4.8" stroke="currentColor" strokeWidth="1.6" />
              <path d="m11.2 11.2 4.3 4.3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {msg}
      </p>
    </>
  );
}
