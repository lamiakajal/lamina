// A typical ocean profile for the chart: how temperature and pressure change with depth.

export const MAX_DEPTH = 11000;

/** Pressure in atmospheres: about 1 at the surface plus 1 for every 10 m. */
export const pressureAtm = (depth: number) => 1 + depth / 10;

/** Typical water temperature at a depth: the surface value cools quickly through the first kilometre and settles near 2 °C. */
export function tempAt(depth: number, surface: number): number {
  const d = Math.max(0, depth);
  return 2 + Math.max(0, surface - 2) * Math.exp(-d / 600);
}

/** Position along the chart, 0 to 1. The top layers get more room, because that is where most things change. */
export const chartX = (depth: number) => Math.sqrt(Math.min(MAX_DEPTH, Math.max(0, depth)) / MAX_DEPTH);
