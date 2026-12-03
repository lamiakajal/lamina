import { store } from "./store";
import { isLowEnd } from "./device";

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
const serverSnapshot = { enabled: true, running: false };
export const getServerSnapshot = () => serverSnapshot;

// how loud each layer is at the start of each zone; in between it blends smoothly
const WAVES = [0.55, 0.12, 0.02, 0, 0, 0]; // surface waves, only near the top
const BODY_HZ = [900, 600, 360, 220, 150, 100]; // how bright the underwater hum sounds
const BODY_GAIN = [0.1, 0.16, 0.18, 0.17, 0.14, 0.1];
const DRONE_HZ = [98, 82, 65, 52, 41, 34];
const DRONE_GAIN = [0, 0.03, 0.05, 0.07, 0.08, 0.08];
const BUBBLE_EVERY = [1.4, 2.2, 5, 9, 16, 28]; // seconds between bubbles

// Every layer has its own key, tempo and a four-bar loop: a chord, and a short tune over it.
// Notes are MIDI numbers; a tune note is [note, start beat, length in beats].
type Note = [number, number, number];
type Bar = { chord: number[]; tune: Note[] };
type Mood = { bpm: number; bars: Bar[]; rest: number; tuneLevel: number; padLevel: number };
const MOODS: Mood[] = [
  // sunlight: C major, bright and open
  {
    bpm: 60, rest: 0, tuneLevel: 0.11, padLevel: 0.075,
    bars: [
      { chord: [48, 55, 59, 64], tune: [[76, 0, 1.5], [72, 1.5, 0.5], [74, 2, 1], [71, 3, 1]] },
      { chord: [45, 52, 55, 60, 64], tune: [[69, 0, 1], [72, 1, 1], [76, 2, 1.5], [74, 3.5, 0.5]] },
      { chord: [41, 48, 52, 57, 64], tune: [[72, 0, 1.5], [69, 1.5, 0.5], [67, 2, 1], [69, 3, 1]] },
      { chord: [43, 50, 55, 59, 64], tune: [[67, 0, 1], [71, 1, 1], [74, 2, 2]] },
    ],
  },
  // twilight: A minor, softer and bluer
  {
    bpm: 52, rest: 0.1, tuneLevel: 0.095, padLevel: 0.075,
    bars: [
      { chord: [45, 52, 55, 59, 64], tune: [[76, 0, 2], [72, 2, 1], [71, 3, 1]] },
      { chord: [41, 48, 52, 57, 64], tune: [[69, 0, 2], [72, 2, 2]] },
      { chord: [48, 55, 59, 64], tune: [[67, 0, 1.5], [71, 1.5, 0.5], [72, 2, 2]] },
      { chord: [40, 47, 52, 55, 62], tune: [[71, 0, 1], [69, 1, 1], [64, 2, 2]] },
    ],
  },
  // midnight: D dorian, slow and low
  {
    bpm: 44, rest: 0.3, tuneLevel: 0.085, padLevel: 0.08,
    bars: [
      { chord: [38, 45, 48, 53, 60], tune: [[69, 0, 2], [65, 2, 2]] },
      { chord: [34, 46, 50, 53, 57], tune: [[62, 0, 2], [65, 2, 1], [67, 3, 1]] },
      { chord: [41, 48, 52, 57], tune: [[64, 0, 3], [60, 3, 1]] },
      { chord: [36, 43, 52, 59], tune: [[62, 0, 2], [60, 2, 2]] },
    ],
  },
  // abyss: F lydian, wide and sparse
  {
    bpm: 38, rest: 0.45, tuneLevel: 0.075, padLevel: 0.085,
    bars: [
      { chord: [29, 36, 41, 48, 52], tune: [[60, 0, 4]] },
      { chord: [26, 38, 45, 48, 53], tune: [[57, 0, 2], [53, 2, 2]] },
      { chord: [34, 41, 46, 50, 57], tune: [[62, 0, 4]] },
      { chord: [36, 43, 48, 53], tune: [[60, 0, 2], [57, 2, 2]] },
    ],
  },
  // hadal: one deep chord and the odd far-away tone
  {
    bpm: 32, rest: 0.6, tuneLevel: 0.06, padLevel: 0.09,
    bars: [
      { chord: [24, 31, 36, 43], tune: [[55, 0, 4]] },
      { chord: [24, 31, 36, 43], tune: [[48, 0, 4]] },
      { chord: [22, 29, 36, 41], tune: [[53, 0, 4]] },
      { chord: [24, 31, 36, 43], tune: [[60, 0, 4]] },
    ],
  },
];

const hz = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12);

function blend(table: number[], t: number): number {
  const c = Math.min(table.length - 1, Math.max(0, t));
  const i = Math.min(table.length - 2, Math.floor(c));
  return table[i] + (table[i + 1] - table[i]) * (c - i);
}

function zoneNow(): number {
  return Math.min(MOODS.length - 1, Math.max(0, Math.floor(store.current)));
}

function makeNoise(c: AudioContext): AudioBuffer {
  // pink-ish noise whose end fades into its start, so it loops without a tick
  const len = Math.floor(c.sampleRate * (isLowEnd() ? 2.5 : 4));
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

// a long, dark room made of decaying noise: it melts the notes into each other
function makeReverb(c: AudioContext): AudioBuffer {
  const seconds = isLowEnd() ? 2.8 : 4.5;
  const len = Math.floor(c.sampleRate * seconds);
  const buf = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    let lp = 0;
    for (let i = 0; i < len; i++) {
      const decay = Math.pow(1 - i / len, 2.6);
      lp += (Math.random() * 2 - 1 - lp) * 0.22; // keeps the tail dark and soft
      d[i] = lp * decay;
    }
  }
  return buf;
}

function build() {
  if (ctx || typeof window === "undefined") return;
  const Ctor: AC | undefined = window.AudioContext ?? (window as unknown as { webkitAudioContext?: AC }).webkitAudioContext;
  if (!Ctor) return;
  // a bigger buffer trades a little delay for no crackle, fine for ambient music
  ctx = new Ctor({ latencyHint: "playback" });
  ctx.onstatechange = publish;
  master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);
  ambient = ctx.createGain();
  ambient.gain.value = 0.6;
  ambient.connect(master);
  fx = ctx.createGain();
  fx.gain.value = 0.9;
  fx.connect(master);
  noise = makeNoise(ctx);
}

let bodyLp: BiquadFilterNode, bodyGain: GainNode, wavesLp: BiquadFilterNode, wavesGain: GainNode, droneOsc: OscillatorNode[], droneGain: GainNode;
let reverbIn: GainNode, dryBus: GainNode, echoIn: GainNode;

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

  // shared space for the music: a dry path, a long reverb and a soft echo
  dryBus = c.createGain();
  dryBus.gain.value = 0.7;
  dryBus.connect(ambient);
  reverbIn = c.createGain();
  const verb = c.createConvolver();
  verb.buffer = makeReverb(c);
  const verbOut = c.createGain();
  verbOut.gain.value = 1.1;
  reverbIn.connect(verb).connect(verbOut).connect(ambient);
  echoIn = c.createGain();
  const echo = c.createDelay(2);
  echo.delayTime.value = 0.62;
  const echoFb = c.createGain();
  echoFb.gain.value = 0.34;
  const echoTone = c.createBiquadFilter();
  echoTone.type = "lowpass";
  echoTone.frequency.value = 1400;
  echoIn.connect(echo);
  echo.connect(echoTone).connect(echoFb).connect(echo);
  echoTone.connect(reverbIn);

  // a steady, soft underwater hum
  bodyLp = c.createBiquadFilter();
  bodyLp.type = "lowpass";
  bodyLp.Q.value = 0.7;
  bodyGain = c.createGain();
  loopNoise(0.9).connect(bodyLp).connect(bodyGain).connect(ambient);

  // surface waves: a swell that rises and falls, brighter on the crest
  wavesLp = c.createBiquadFilter();
  wavesLp.type = "lowpass";
  wavesLp.frequency.value = 500;
  wavesLp.Q.value = 0.5;
  wavesGain = c.createGain();
  wavesGain.gain.value = 0;
  loopNoise(1.1).connect(wavesLp).connect(wavesGain).connect(ambient);

  // a low drone that grows with depth
  const droneLp = c.createBiquadFilter();
  droneLp.type = "lowpass";
  droneLp.frequency.value = 380;
  droneGain = c.createGain();
  droneGain.gain.value = 0;
  droneOsc = [c.createOscillator(), c.createOscillator(), c.createOscillator()];
  droneOsc[0].type = "sine";
  droneOsc[1].type = "triangle";
  droneOsc[2].type = "sine";
  [1, 0.6, 0.3].forEach((lvl, i) => {
    const g = c.createGain();
    g.gain.value = lvl;
    droneOsc[i].connect(g).connect(droneLp);
    droneOsc[i].start();
  });
  droneLp.connect(droneGain).connect(ambient);

  const follow = () => {
    if (!ctx || ctx.state !== "running") return;
    const t = store.current;
    const now = ctx.currentTime;
    bodyLp.frequency.setTargetAtTime(blend(BODY_HZ, t), now, 1.2);
    bodyGain.gain.setTargetAtTime(blend(BODY_GAIN, t), now, 1.2);
    droneGain.gain.setTargetAtTime(blend(DRONE_GAIN, t), now, 1.5);
    const f = blend(DRONE_HZ, t);
    droneOsc[0].frequency.setTargetAtTime(f, now, 1.5);
    droneOsc[1].frequency.setTargetAtTime(f * 1.004, now, 1.5);
    droneOsc[2].frequency.setTargetAtTime(f * 2, now, 1.5);
  };
  window.setInterval(() => {
    if (!document.hidden) follow();
  }, 250);
  follow();

  // one wave: it builds for a few seconds, crests, and slides back
  const wave = () => {
    if (ctx && ctx.state === "running" && enabled) {
      const level = blend(WAVES, store.current);
      const now = ctx.currentTime;
      const up = 2.6 + Math.random() * 1.4;
      const down = 3.4 + Math.random() * 2;
      wavesGain.gain.cancelScheduledValues(now);
      wavesGain.gain.setValueAtTime(wavesGain.gain.value, now);
      wavesGain.gain.linearRampToValueAtTime(level, now + up);
      wavesGain.gain.linearRampToValueAtTime(level * 0.18, now + up + down);
      wavesLp.frequency.cancelScheduledValues(now);
      wavesLp.frequency.setValueAtTime(wavesLp.frequency.value, now);
      wavesLp.frequency.linearRampToValueAtTime(900, now + up);
      wavesLp.frequency.linearRampToValueAtTime(380, now + up + down);
    }
    window.setTimeout(wave, 6500 + Math.random() * 2500);
  };
  wave();

  // the music: one bar at a time, a chord that swells in, a soft rolling arpeggio, and a tune on top
  let bar = 0;
  const barLoop = () => {
    const m = MOODS[zoneNow()];
    const beat = 60 / m.bpm;
    const len = beat * 4;
    if (ctx && ctx.state === "running" && enabled) {
      const b = m.bars[bar % m.bars.length];
      b.chord.forEach((n, i) => padVoice(hz(n), m.padLevel / Math.sqrt(b.chord.length), i * 0.12, len * 1.25));
      // a gentle harp-like roll through the chord
      const roll = b.chord.slice(1).concat(b.chord[1] + 12);
      roll.forEach((n, i) => pluck(hz(n + 12), m.tuneLevel * 0.35, i * beat * 0.75));
      if (Math.random() >= m.rest) b.tune.forEach(([n, at]) => bell(hz(n), m.tuneLevel, at * beat + 0.05 * Math.random()));
    }
    bar++;
    window.setTimeout(barLoop, len * 1000);
  };
  window.setTimeout(barLoop, 800);

  const bubbleLoop = () => {
    if (ctx && ctx.state === "running" && enabled) bubble(0.03 + 0.03 * (1 - Math.min(1, store.current / 5)));
    window.setTimeout(bubbleLoop, (0.5 + Math.random()) * 1000 * blend(BUBBLE_EVERY, store.current));
  };
  window.setTimeout(bubbleLoop, 1200);
}

// one voice of a chord: two gently detuned oscillators with a long swell
function padVoice(freq: number, level: number, delay: number, dur: number) {
  if (!ctx || !dryBus) return;
  const t = ctx.currentTime + delay;
  const attack = dur * 0.4;
  const hold = dur * 0.1;
  const release = dur * 0.9;
  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = Math.min(1400, freq * 5);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(level, t + attack);
  g.gain.setValueAtTime(level, t + attack + hold);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + hold + release);
  const types: OscillatorType[] = ["sine", "triangle", "sine"];
  const detune = [-5, 5, 0];
  const mul = [1, 1, 2]; // an octave above, so low notes can still be heard on small speakers
  const amp = [1, 0.35, 0.3];
  types.forEach((type, i) => {
    const o = ctx!.createOscillator();
    const og = ctx!.createGain();
    o.type = type;
    o.frequency.value = freq * mul[i];
    o.detune.value = detune[i];
    og.gain.value = amp[i];
    o.connect(og).connect(lp);
    o.start(t);
    o.stop(t + attack + hold + release + 0.1);
  });
  lp.connect(g);
  g.connect(dryBus);
  g.connect(reverbIn);
}

// a soft plucked note: quick, round and short, used for the rolling arpeggio
function pluck(freq: number, level: number, delay: number) {
  if (!ctx || !dryBus) return;
  const t = ctx.currentTime + delay;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(level, t + 0.03);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 2.6);
  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 1500;
  const o = ctx.createOscillator();
  o.type = "triangle";
  o.frequency.value = freq;
  o.connect(lp).connect(g);
  o.start(t);
  o.stop(t + 2.8);
  g.connect(dryBus);
  g.connect(reverbIn);
}

// a soft bell: a pure tone with faint overtones, then a long tail into the echo and reverb
function bell(freq: number, level: number, delay: number) {
  if (!ctx || !dryBus) return;
  const t = ctx.currentTime + delay;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(level, t + 0.04);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 4.2);
  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 2000;
  [[1, 1], [2, 0.22], [3.01, 0.06]].forEach(([mul, a]) => {
    const o = ctx!.createOscillator();
    const og = ctx!.createGain();
    o.type = "sine";
    o.frequency.value = freq * mul;
    og.gain.value = a;
    o.connect(og).connect(lp);
    o.start(t);
    o.stop(t + 4.4);
  });
  lp.connect(g);
  g.connect(dryBus);
  g.connect(echoIn);
  g.connect(reverbIn);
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
  s.start(t, Math.random() * 3);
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
