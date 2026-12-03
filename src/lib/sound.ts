import { store } from "./store";

/**
 * The ocean's sound. The music is five ready-made loops in /public/audio, one per
 * zone, played with plain <audio> elements: the most reliable thing a browser has,
 * so it keeps going on phones and needs no special set-up. Neighbouring zones fade
 * into each other as you scroll. The small effects (bubbles, pops, the sonar ping)
 * are made live with the Web Audio API.
 *
 * Browsers only allow sound after a tap, click or key press, so playback waits for
 * the first one. Sound is on by default and the choice to mute is remembered.
 */

const KEY = "lamina-sound";
const TRACKS = 5;
const LOUD = 0.8;

let enabled = true;
let unlocked = false;
let inited = false;
let fixedVolume = false; // iPhones ignore element.volume, so only one loop can play there
let tracks: HTMLAudioElement[] = [];
let level: number[] = [];

// the little bits of state the speaker button needs
const listeners = new Set<() => void>();
let snapshot = { enabled: true, running: false };
function publish() {
  const next = { enabled, running: unlocked && enabled };
  if (next.enabled !== snapshot.enabled || next.running !== snapshot.running) {
    snapshot = next;
    listeners.forEach((l) => l());
  }
}
export function subscribe(l: () => void): () => void {
  listeners.add(l);
  return () => listeners.delete(l);
}
export const getSnapshot = () => snapshot;
const serverSnapshot = { enabled: true, running: false };
export const getServerSnapshot = () => serverSnapshot;

// how loud each loop should be at this depth: a soft overlap between neighbours
function targets(t: number): number[] {
  const out: number[] = [];
  for (let i = 0; i < TRACKS; i++) {
    const centre = i + 0.5;
    let w = Math.max(0, 1 - Math.abs(t - centre));
    if (i === 0 && t < centre) w = 1;
    if (i === TRACKS - 1 && t > centre) w = 1;
    out.push(Math.sqrt(w));
  }
  return out;
}

function make() {
  if (tracks.length || typeof window === "undefined") return;
  tracks = Array.from({ length: TRACKS }, (_, i) => {
    const a = new Audio(`/audio/zone-${i}.mp3`);
    a.loop = true;
    a.preload = i === 0 ? "auto" : "metadata";
    a.volume = 0;
    return a;
  });
  level = tracks.map(() => 0);
  const probe = tracks[0];
  probe.volume = 0.5;
  fixedVolume = Math.abs(probe.volume - 0.5) > 0.01;
  probe.volume = 0;
}

let soloIndex = 0;

function mix() {
  if (!tracks.length) return;
  const live = enabled && unlocked && !document.hidden;
  const want = targets(store.current);

  if (fixedVolume) {
    // one element only: it was started by a tap, so it may change tracks later
    const a = tracks[0];
    const next = want.indexOf(Math.max(...want));
    if (next !== soloIndex) {
      soloIndex = next;
      a.src = `/audio/zone-${next}.mp3`;
    }
    if (live && a.paused) a.play().catch(() => {});
    else if (!live && !a.paused) a.pause();
    return;
  }

  tracks.forEach((a, i) => {
    const goal = live ? want[i] : 0;
    level[i] += (goal - level[i]) * 0.18;
    if (Math.abs(goal - level[i]) < 0.004) level[i] = goal;
    a.volume = Math.min(1, Math.max(0, level[i] * LOUD));
    const audible = goal > 0.001 || level[i] > 0.004;
    if (audible && a.paused) a.play().catch(() => {});
    else if (!audible && !a.paused) a.pause();
  });
}

/* ---------- small effects, made live ---------- */

let ctx: AudioContext | null = null;
let fx: GainNode | null = null;
let noise: AudioBuffer | null = null;

function buildFx() {
  if (ctx || typeof window === "undefined") return;
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return;
  try {
    ctx = new Ctor();
  } catch {
    return;
  }
  fx = ctx.createGain();
  fx.gain.value = 0.9;
  fx.connect(ctx.destination);
  const len = Math.floor(ctx.sampleRate * 2);
  noise = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = noise.getChannelData(0);
  let b = 0;
  for (let i = 0; i < len; i++) {
    b = 0.97 * b + (Math.random() * 2 - 1) * 0.12;
    d[i] = b;
  }
}

const running = () => enabled && unlocked && !!ctx && ctx.state === "running";

/** Wakes the sound. Safe to call on every tap. */
export function unlock() {
  make();
  buildFx();
  ctx?.resume().catch(() => {});
  unlocked = true;
  mix();
  publish();
}

export function setEnabled(on: boolean) {
  enabled = on;
  try {
    localStorage.setItem(KEY, on ? "on" : "off");
  } catch {}
  if (on) unlock();
  mix();
  publish();
}

/** Call once on the client. Reads the saved choice and waits for the first tap. */
export function initSound() {
  if (typeof window === "undefined" || inited) return;
  inited = true;
  try {
    enabled = localStorage.getItem(KEY) !== "off";
  } catch {
    enabled = true;
  }
  make();
  const wake = () => {
    if (!enabled) return;
    unlock();
    // keep listening: a phone call or the lock screen can stop the audio, the next tap restarts it
  };
  window.addEventListener("pointerdown", wake, { passive: true });
  window.addEventListener("keydown", wake);
  window.addEventListener("touchend", wake, { passive: true });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && enabled && unlocked) ctx?.resume().catch(() => {});
    mix();
  });
  // follows the scroll, and quietly restarts anything the system paused on its own
  window.setInterval(mix, 100);
  publish();
}

function env(g: GainNode, t0: number, attack: number, peak: number, decay: number) {
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(peak, t0 + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + attack + decay);
}

function blip(from: number, to: number, glide: number, peak: number, decay: number, dest?: AudioNode) {
  if (!ctx || !fx) return;
  const t = ctx.currentTime;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = "sine";
  o.frequency.setValueAtTime(from, t);
  o.frequency.exponentialRampToValueAtTime(to, t + glide);
  env(g, t, 0.005, peak, decay);
  o.connect(g).connect(dest ?? fx);
  o.start(t);
  o.stop(t + 0.01 + decay + 0.05);
}

function bubble(level: number) {
  const f = 260 + Math.random() * 420;
  blip(f, f * (2 + Math.random()), 0.07, level, 0.12);
}

/** A drop of food hitting the water. */
export function drop() {
  if (!running()) return;
  blip(480, 1500, 0.09, 0.13, 0.26);
}

let lastPop = 0;
/** A fish takes a pellet. */
export function pop() {
  if (!running() || !ctx) return;
  const now = ctx.currentTime;
  if (now - lastPop < 0.08) return;
  lastPop = now;
  const f = 900 + Math.random() * 500;
  blip(f, f * 0.4, 0.06, 0.09, 0.1);
}

/** A soft sonar ping with an echo, for starting or stopping the slow dive. */
export function sonar() {
  if (!running() || !ctx || !fx) return;
  const echo = ctx.createDelay(1);
  echo.delayTime.value = 0.34;
  const fb = ctx.createGain();
  fb.gain.value = 0.38;
  const wet = ctx.createGain();
  wet.gain.value = 0.55;
  echo.connect(fb).connect(echo);
  echo.connect(wet).connect(fx);
  blip(880, 860, 1, 0.2, 1.5, fx);
  blip(880, 860, 1, 0.2, 1.5, echo);
}

function sweep(from: number, to: number, seconds: number, peak: number, type: BiquadFilterType, q: number) {
  if (!ctx || !fx || !noise) return;
  const t = ctx.currentTime;
  const s = ctx.createBufferSource();
  s.buffer = noise;
  s.loop = true;
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.Q.value = q;
  f.frequency.setValueAtTime(from, t);
  f.frequency.exponentialRampToValueAtTime(to, t + seconds);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + seconds * 0.55);
  g.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
  s.connect(f).connect(g).connect(fx);
  s.start(t, Math.random());
  s.stop(t + seconds + 0.1);
}

/** Water filling the screen while the page loads. */
export function rise(seconds = 2.8) {
  if (!running()) return;
  sweep(160, 2000, seconds, 0.32, "bandpass", 1.0);
  for (let i = 0; i < 9; i++) window.setTimeout(() => running() && bubble(0.12), (i / 9) * seconds * 1000 + Math.random() * 120);
}

/** The curtain opening. */
export function whoosh() {
  if (!running()) return;
  sweep(2200, 260, 1.2, 0.28, "bandpass", 0.8);
}
