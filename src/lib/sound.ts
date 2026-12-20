import { store } from "./store";
import { getSub } from "./sub";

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
const VOL_KEY = "lamina-volume";
// The sound starts at a modest level on purpose, not at full. Even around 30 to 40 percent on the slider it
// is clearly audible, and the visitor can raise or lower it with the volume control. The choice is remembered.
// The slider is 0 to 1, and a gentle curve keeps the lower half useful instead of nearly silent.
export const DEFAULT_VOLUME = 0.4;
let volume = DEFAULT_VOLUME;
const curve = (v: number) => Math.pow(v, 1.15);
const TRACKS = 5;
const LOUD = 1;

let enabled = true;
let unlocked = false;
let inited = false;
let fixedVolume = false; // iPhones ignore element.volume, so only one loop can play there
let tracks: HTMLAudioElement[] = [];
let level: number[] = [];

// the little bits of state the speaker button needs
const listeners = new Set<() => void>();
let snapshot = { enabled: true, running: false, volume: DEFAULT_VOLUME };
function publish() {
  const next = { enabled, running: unlocked && enabled, volume };
  if (next.enabled !== snapshot.enabled || next.running !== snapshot.running || next.volume !== snapshot.volume) {
    snapshot = next;
    listeners.forEach((l) => l());
  }
}
export function subscribe(l: () => void): () => void {
  listeners.add(l);
  return () => listeners.delete(l);
}
export const getSnapshot = () => snapshot;
const serverSnapshot = { enabled: true, running: false, volume: DEFAULT_VOLUME };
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
    a.volume = Math.min(1, Math.max(0, level[i] * LOUD * curve(volume)));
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
  fx.gain.value = 0.9 * curve(volume);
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

/** Sets how loud everything is, from 0 to 1, and remembers it. */
export function setVolume(v: number) {
  volume = Math.min(1, Math.max(0, Number.isFinite(v) ? v : DEFAULT_VOLUME));
  try {
    localStorage.setItem(VOL_KEY, String(volume));
  } catch {}
  if (fx && ctx) fx.gain.setTargetAtTime(0.9 * curve(volume), ctx.currentTime, 0.05);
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
  try {
    const saved = parseFloat(localStorage.getItem(VOL_KEY) ?? "");
    if (Number.isFinite(saved)) volume = Math.min(1, Math.max(0, saved));
  } catch {}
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
  window.setInterval(() => {
    mix();
    ambience();
  }, 100);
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

/* ---------- sound layers on top of the music ---------- */
// Everything below is made live and sits quietly under the loops. The numbers are the volumes:
// raise or lower them here if a layer is too loud or too shy.
const LAYER = { bubbles: 0.05, wash: 0.05, whale: 0.07, creak: 0.09, rumble: 0.2, hum: 0.05, ping: 0.05 };

const smooth = (a: number, b: number, x: number) => {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};

let rumbleGain: GainNode | null = null;
let humGain: GainNode | null = null;
let echoBus: GainNode | null = null;

// a long soft echo that the whale calls and creaks are sent through
function buildLayers() {
  if (!ctx || !fx || !noise || rumbleGain) return;
  const t = ctx.currentTime;

  // the pressure of the deep: very low filtered noise that grows with depth
  const src = ctx.createBufferSource();
  src.buffer = noise;
  src.loop = true;
  const low = ctx.createBiquadFilter();
  low.type = "lowpass";
  low.frequency.value = 85;
  rumbleGain = ctx.createGain();
  rumbleGain.gain.value = 0;
  src.connect(low).connect(rumbleGain).connect(fx);
  src.start(t, Math.random());

  // the submarine's engine: two low tones with a slow wobble
  humGain = ctx.createGain();
  humGain.gain.value = 0;
  const tone = ctx.createBiquadFilter();
  tone.type = "lowpass";
  tone.frequency.value = 170;
  tone.connect(humGain).connect(fx);
  for (const [type, f] of [["sine", 52], ["triangle", 78.5]] as const) {
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.value = f;
    o.connect(tone);
    o.start(t);
  }
  const wobble = ctx.createOscillator();
  wobble.frequency.value = 0.35;
  const depth = ctx.createGain();
  depth.gain.value = 0.012;
  wobble.connect(depth).connect(humGain.gain);
  wobble.start(t);

  // the echo bus
  echoBus = ctx.createGain();
  const delay = ctx.createDelay(2);
  delay.delayTime.value = 0.62;
  const fb = ctx.createGain();
  fb.gain.value = 0.42;
  const damp = ctx.createBiquadFilter();
  damp.type = "lowpass";
  damp.frequency.value = 700;
  echoBus.connect(delay);
  delay.connect(damp).connect(fb).connect(delay);
  damp.connect(fx);
}

/** A slow whale song, far away: a few long glides with a little vibrato. */
function whale() {
  if (!ctx || !fx || !echoBus) return;
  const t0 = ctx.currentTime;
  const notes = 2 + Math.floor(Math.random() * 3);
  let at = t0;
  for (let i = 0; i < notes; i++) {
    const base = 140 + Math.random() * 120;
    const len = 2.2 + Math.random() * 1.8;
    const o = ctx.createOscillator();
    o.type = "sine";
    o.frequency.setValueAtTime(base, at);
    o.frequency.exponentialRampToValueAtTime(base * (1.3 + Math.random() * 0.7), at + len * 0.55);
    o.frequency.exponentialRampToValueAtTime(base * (0.8 + Math.random() * 0.3), at + len);
    const vib = ctx.createOscillator();
    vib.frequency.value = 4 + Math.random() * 2;
    const vibAmt = ctx.createGain();
    vibAmt.gain.value = 5;
    vib.connect(vibAmt).connect(o.frequency);
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 800;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(LAYER.whale, at + len * 0.4);
    g.gain.exponentialRampToValueAtTime(0.0001, at + len);
    o.connect(lp).connect(g);
    g.connect(fx);
    g.connect(echoBus);
    o.start(at);
    vib.start(at);
    o.stop(at + len + 0.1);
    vib.stop(at + len + 0.1);
    at += len * 0.85;
  }
}

/** The groan of metal and pressure far below. */
function creak() {
  if (!ctx || !fx || !echoBus) return;
  const t = ctx.currentTime;
  const len = 2 + Math.random() * 2;
  const o = ctx.createOscillator();
  o.type = "sawtooth";
  const f = 60 + Math.random() * 40;
  o.frequency.setValueAtTime(f, t);
  o.frequency.exponentialRampToValueAtTime(f * (0.6 + Math.random() * 0.25), t + len);
  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.setValueAtTime(260, t);
  lp.frequency.exponentialRampToValueAtTime(110, t + len);
  lp.Q.value = 9;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(LAYER.creak, t + len * 0.35);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(lp).connect(g);
  g.connect(fx);
  g.connect(echoBus);
  o.start(t);
  o.stop(t + len + 0.1);
}

const nextAt: Record<string, number> = {};
// true when it is time for this layer's next sound; it then picks a new random wait
function due(key: string, now: number, minS: number, maxS: number, firstS: number) {
  if (nextAt[key] === undefined) nextAt[key] = now + firstS * 1000;
  if (now < nextAt[key]) return false;
  nextAt[key] = now + (minS + Math.random() * (maxS - minS)) * 1000;
  return true;
}

/** Decides, a few times a second, which layers are heard at this depth. */
function ambience() {
  if (!ctx) return;
  const audible = running() && !document.hidden;
  if (audible) buildLayers();
  if (!rumbleGain || !humGain) return;
  const now = performance.now();
  const t = store.current;
  const sub = getSub();
  const when = ctx.currentTime;

  rumbleGain.gain.setTargetAtTime(audible ? LAYER.rumble * smooth(1.8, 4.2, t) : 0, when, 0.5);
  humGain.gain.setTargetAtTime(audible && sub ? LAYER.hum : 0, when, 0.6);
  if (!audible) return;

  if (t < 1.3 && due("bubbles", now, 0.8, 2.6, 1)) bubble(LAYER.bubbles);
  if (t < 1.2 && due("wash", now, 6, 11, 3)) sweep(300, 900, 5, LAYER.wash, "bandpass", 0.7);
  if (t > 0.9 && t < 3.4 && due("whale", now, 24, 48, 9)) whale();
  if (t > 2.5 && due("creak", now, 14, 30, 7)) creak();
  if (sub && due("ping", now, 7, 11, 2)) blip(1250, 1210, 0.8, LAYER.ping, 1.4, echoBus ?? undefined);
}

/** The camera in the submarine. */
export function shutter() {
  if (!running() || !ctx || !fx || !noise) return;
  const t = ctx.currentTime;
  const s = ctx.createBufferSource();
  s.buffer = noise;
  const hp = ctx.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.value = 1800;
  const g = ctx.createGain();
  env(g, t, 0.004, 0.3, 0.07);
  s.connect(hp).connect(g).connect(fx);
  s.start(t, Math.random());
  s.stop(t + 0.15);
  blip(2200, 900, 0.04, 0.08, 0.09);
}
