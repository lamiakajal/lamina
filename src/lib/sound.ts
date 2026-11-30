import { store } from "./store";

/**
 * The ocean's sound, made live in the browser with the Web Audio API. Nothing is
 * downloaded: a soft noise bed, a low drone and the odd bubble are shaped by how
 * deep you are, so the water gets darker and quieter as you scroll down.
 *
 * Browsers only allow sound after a tap, click or key press, so the engine waits
 * for the first one. Sound is on by default and the choice to mute is remembered.
 */

const KEY = "lamina-sound";

type AC = typeof AudioContext;

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let ambient: GainNode | null = null;
let fx: GainNode | null = null;
let noise: AudioBuffer | null = null;
let started = false;
let enabled = true;
let wasRunning = false;

// the little bits of state the speaker button needs
const listeners = new Set<() => void>();
let snapshot = { enabled: true, running: false };
function publish() {
  const next = { enabled, running: !!ctx && ctx.state === "running" };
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
export const getServerSnapshot = () => ({ enabled: true, running: false });

// values at the start of each layer; in between they are blended smoothly
const BODY_HZ = [1100, 700, 380, 220, 140, 90]; // how bright the water sounds
const BODY_GAIN = [0.5, 0.45, 0.4, 0.33, 0.27, 0.2];
const SWISH_GAIN = [0.12, 0.09, 0.05, 0.03, 0.015, 0.008]; // moving water
const DRONE_HZ = [98, 82, 65, 52, 41, 34];
const DRONE_GAIN = [0, 0.04, 0.08, 0.1, 0.11, 0.12];
const BUBBLE_EVERY = [1.2, 1.8, 4, 8, 14, 25]; // seconds between bubbles

function blend(table: number[], t: number): number {
  const c = Math.min(table.length - 1, Math.max(0, t));
  const i = Math.min(table.length - 2, Math.floor(c));
  return table[i] + (table[i + 1] - table[i]) * (c - i);
}

function makeNoise(c: AudioContext): AudioBuffer {
  // pink-ish noise whose end fades into its start, so it loops without a tick
  const len = Math.floor(c.sampleRate * 4);
  const fade = Math.floor(c.sampleRate * 0.5);
  const raw = new Float32Array(len + fade);
  let b0 = 0, b1 = 0, b2 = 0;
  for (let i = 0; i < raw.length; i++) {
    const w = Math.random() * 2 - 1;
    b0 = 0.99765 * b0 + w * 0.099046;
    b1 = 0.963 * b1 + w * 0.2965164;
    b2 = 0.57 * b2 + w * 1.0526913;
    raw[i] = (b0 + b1 + b2 + w * 0.1848) * 0.2;
  }
  const buf = c.createBuffer(1, len, c.sampleRate);
  const out = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    if (i < fade) {
      const a = (i / fade) * (Math.PI / 2);
      out[i] = raw[i] * Math.sin(a) + raw[len + i] * Math.cos(a);
    } else out[i] = raw[i];
  }
  return buf;
}

function build() {
  if (ctx || typeof window === "undefined") return;
  const Ctor: AC | undefined = window.AudioContext ?? (window as unknown as { webkitAudioContext?: AC }).webkitAudioContext;
  if (!Ctor) return;
  ctx = new Ctor();
  ctx.onstatechange = publish;
  master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);
  ambient = ctx.createGain();
  ambient.gain.value = 0.55;
  ambient.connect(master);
  fx = ctx.createGain();
  fx.gain.value = 0.9;
  fx.connect(master);
  noise = makeNoise(ctx);
}

let bodyLp: BiquadFilterNode, bodyGain: GainNode, swishGain: GainNode, droneOsc: OscillatorNode[], droneGain: GainNode;

function startAmbient() {
  if (!ctx || !ambient || !noise || started) return;
  started = true;
  const c = ctx;

  const loopNoise = (rate: number) => {
    const s = c.createBufferSource();
    s.buffer = noise;
    s.loop = true;
    s.playbackRate.value = rate;
    s.start(0, Math.random() * 3);
    return s;
  };

  // the body of the water
  bodyLp = c.createBiquadFilter();
  bodyLp.type = "lowpass";
  bodyLp.Q.value = 1.1;
  bodyGain = c.createGain();
  loopNoise(1).connect(bodyLp).connect(bodyGain).connect(ambient);
  const lfo1 = c.createOscillator();
  lfo1.frequency.value = 0.06;
  const lfo1Amt = c.createGain();
  lfo1Amt.gain.value = 120;
  lfo1.connect(lfo1Amt).connect(bodyLp.frequency);
  lfo1.start();

  // water moving past, a slow swell in the mid range
  const swishBp = c.createBiquadFilter();
  swishBp.type = "bandpass";
  swishBp.frequency.value = 520;
  swishBp.Q.value = 0.8;
  swishGain = c.createGain();
  loopNoise(0.83).connect(swishBp).connect(swishGain).connect(ambient);
  const lfo2 = c.createOscillator();
  lfo2.frequency.value = 0.11;
  const lfo2Amt = c.createGain();
  lfo2Amt.gain.value = 0.5;
  lfo2.connect(lfo2Amt).connect(swishGain.gain);
  lfo2.start();

  // a low drone that grows with depth: two slightly different pitches beat slowly
  const droneLp = c.createBiquadFilter();
  droneLp.type = "lowpass";
  droneLp.frequency.value = 420;
  droneGain = c.createGain();
  droneGain.gain.value = 0;
  droneOsc = [c.createOscillator(), c.createOscillator(), c.createOscillator()];
  droneOsc[0].type = "triangle";
  droneOsc[1].type = "sine";
  droneOsc[2].type = "sine";
  const levels = [1, 0.8, 0.25];
  droneOsc.forEach((o, i) => {
    const g = c.createGain();
    g.gain.value = levels[i];
    o.connect(g).connect(droneLp);
    o.start();
  });
  droneLp.connect(droneGain).connect(ambient);

  const follow = () => {
    if (!ctx || ctx.state !== "running") return;
    const t = store.current;
    const now = ctx.currentTime;
    bodyLp.frequency.setTargetAtTime(blend(BODY_HZ, t), now, 0.6);
    bodyGain.gain.setTargetAtTime(blend(BODY_GAIN, t), now, 0.6);
    swishGain.gain.setTargetAtTime(blend(SWISH_GAIN, t), now, 0.6);
    droneGain.gain.setTargetAtTime(blend(DRONE_GAIN, t), now, 0.8);
    const f = blend(DRONE_HZ, t);
    droneOsc[0].frequency.setTargetAtTime(f, now, 0.8);
    droneOsc[1].frequency.setTargetAtTime(f * 1.006, now, 0.8);
    droneOsc[2].frequency.setTargetAtTime(f * 2, now, 0.8);
  };
  window.setInterval(follow, 160);
  follow();

  const bubbleLoop = () => {
    if (ctx && ctx.state === "running" && enabled) bubble(0.05 + 0.05 * (1 - Math.min(1, store.current / 5)));
    window.setTimeout(bubbleLoop, (0.5 + Math.random()) * 1000 * blend(BUBBLE_EVERY, store.current));
  };
  window.setTimeout(bubbleLoop, 1200);
}

function running(): boolean {
  return !!ctx && ctx.state === "running" && enabled && !!fx;
}

function applyMaster() {
  if (!ctx || !master) return;
  master.gain.setTargetAtTime(enabled ? 0.9 : 0, ctx.currentTime, 0.25);
}

/** Wakes the engine. Safe to call on every tap. */
export function unlock() {
  build();
  if (!ctx) return;
  ctx.resume().then(() => {
    startAmbient();
    applyMaster();
    publish();
  }).catch(() => {});
}

export function setEnabled(on: boolean) {
  enabled = on;
  try {
    localStorage.setItem(KEY, on ? "on" : "off");
  } catch {}
  if (on) unlock();
  applyMaster();
  publish();
}

/** Call once on the client. Reads the saved choice and waits for the first tap. */
let inited = false;
export function initSound() {
  if (typeof window === "undefined" || inited) return;
  inited = true;
  try {
    enabled = localStorage.getItem(KEY) !== "off";
  } catch {
    enabled = true;
  }
  build();
  applyMaster();
  const wake = () => {
    if (enabled) unlock();
    if (ctx && ctx.state === "running") {
      window.removeEventListener("pointerdown", wake);
      window.removeEventListener("keydown", wake);
      window.removeEventListener("touchend", wake);
    }
  };
  window.addEventListener("pointerdown", wake);
  window.addEventListener("keydown", wake);
  window.addEventListener("touchend", wake);
  // some browsers already allow sound for people who have used the site before
  if (enabled) unlock();
  document.addEventListener("visibilitychange", () => {
    if (!ctx) return;
    if (document.hidden) {
      wasRunning = ctx.state === "running";
      ctx.suspend().catch(() => {});
    } else if (wasRunning && enabled) {
      ctx.resume().catch(() => {});
    }
  });
  publish();
}

/* ---------- small sounds ---------- */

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
  if (!ctx || !ambient) return;
  const f = 260 + Math.random() * 420;
  blip(f, f * (2 + Math.random()), 0.07, level, 0.12, ambient);
}

/** A drop of food hitting the water. */
export function drop() {
  if (!running()) return;
  blip(480, 1500, 0.09, 0.2, 0.22);
}

let lastPop = 0;
/** A fish takes a pellet. */
export function pop() {
  if (!running() || !ctx) return;
  const now = ctx.currentTime;
  if (now - lastPop < 0.08) return;
  lastPop = now;
  const f = 900 + Math.random() * 500;
  blip(f, f * 0.35, 0.05, 0.15, 0.08);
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
  s.start(t, Math.random() * 3);
  s.stop(t + seconds + 0.1);
}

/** Water filling the screen while the page loads. */
export function rise(seconds = 2.8) {
  if (!running()) return;
  sweep(160, 2400, seconds, 0.5, "bandpass", 1.3);
  for (let i = 0; i < 9; i++) window.setTimeout(() => running() && bubble(0.12), (i / 9) * seconds * 1000 + Math.random() * 120);
}

/** The curtain opening. */
export function whoosh() {
  if (!running()) return;
  sweep(2600, 260, 1.1, 0.45, "bandpass", 0.9);
}
