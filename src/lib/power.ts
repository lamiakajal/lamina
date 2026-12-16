// How hard the site works. "auto" decides from the device, "light" always uses the gentle settings
// (fewer animals and particles, small videos), "full" always uses everything. The choice is kept in this browser.
import { useSyncExternalStore } from "react";

export type PowerMode = "auto" | "light" | "full";
export const POWER_MODES: readonly PowerMode[] = ["auto", "light", "full"];

const KEY = "lamina-power";

export type Env = { coarse: boolean; width: number; cores: number; memory: number };

/** The rule "auto" uses: phones, small screens and modest machines get the gentle settings. */
export const autoLow = (e: Env) => e.coarse || e.width < 720 || e.cores <= 4 || e.memory <= 4;

export const lowFor = (mode: PowerMode, auto: boolean) => (mode === "light" ? true : mode === "full" ? false : auto);

function readEnv(): Env {
  return {
    coarse: window.matchMedia("(pointer: coarse)").matches,
    width: window.innerWidth,
    cores: navigator.hardwareConcurrency ?? 8,
    memory: (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8,
  };
}

let mode: PowerMode = "auto";
let auto = false;
let loaded = false;
let low = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  auto = autoLow(readEnv());
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === "light" || saved === "full" || saved === "auto") mode = saved;
  } catch {}
  low = lowFor(mode, auto);
}

export function getPowerMode(): PowerMode {
  load();
  return mode;
}
export const getServerPowerMode = (): PowerMode => "auto";

export function setPowerMode(next: PowerMode) {
  load();
  mode = next;
  low = lowFor(mode, auto);
  try {
    localStorage.setItem(KEY, next);
  } catch {}
  listeners.forEach((l) => l());
}

/** True when the gentle settings should be used right now. */
export function isLow(): boolean {
  load();
  return low;
}

export function subscribePower(l: () => void): () => void {
  load();
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

/** React: the gentle-settings flag, updating when the visitor changes the mode. */
export const useLowPower = (): boolean => useSyncExternalStore(subscribePower, isLow, () => false);
export const usePowerMode = (): PowerMode => useSyncExternalStore(subscribePower, getPowerMode, getServerPowerMode);
