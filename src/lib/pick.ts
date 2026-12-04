// Lets a tap find the animal under it. Every school of pictures registers a finder here;
// the card that shows the name listens for the result.

export type Hit = { file: string; depth: number };
type Finder = (x: number, y: number) => Hit | null;

const finders = new Set<Finder>();

export function registerFinder(f: Finder): () => void {
  finders.add(f);
  return () => finders.delete(f);
}

/** The animal nearest to the camera at this screen point (x, y from -1 to 1), if any. */
export function findAt(x: number, y: number): Hit | null {
  let best: Hit | null = null;
  finders.forEach((f) => {
    const h = f(x, y);
    if (h && (!best || h.depth < best.depth)) best = h;
  });
  return best;
}

export type Picked = { file: string; x: number; y: number; id: number } | null;
let current: Picked = null;
let counter = 0;
const listeners = new Set<() => void>();

export const subscribePick = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};
export const getPicked = () => current;
export const getServerPicked = (): Picked => null;

export function setPicked(file: string | null, x = 0, y = 0) {
  current = file ? { file, x, y, id: ++counter } : null;
  listeners.forEach((l) => l());
}
