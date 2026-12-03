/** Phones and small or older laptops get lighter effects: fewer animals and particles, no extras. */
export function isLowEnd(): boolean {
  if (typeof window === "undefined") return false;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  return coarse || window.innerWidth < 720 || (navigator.hardwareConcurrency ?? 8) <= 4 || memory <= 4;
}
