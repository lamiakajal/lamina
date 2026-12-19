// The rules of the diver, kept apart from the screen so they can be tested.

/** From this depth (metres) the diver wears the hard pressure suit instead of the wetsuit. */
export const SUIT_DEPTH = 100;

export type Suit = "wetsuit" | "pressure";

export const suitAt = (depth: number): Suit => (depth >= SUIT_DEPTH ? "pressure" : "wetsuit");

/**
 * Share of a full tank used per second. A wetsuit tank lasts two minutes of swimming,
 * the pressure suit carries twice as much, and floating still uses a little less.
 */
export function airDrain(suit: Suit, moving: boolean): number {
  const base = suit === "pressure" ? 1 / 240 : 1 / 120;
  return moving ? base : base * 0.6;
}

/** When the tank is empty the diver drifts and breathes again at this share per second. */
export const AIR_REFILL = 1 / 20;
/** Controls come back once the tank is this full again. */
export const AIR_RESUME = 0.3;

/** One step of the air supply. `empty` stays true until enough air is back. */
export function stepAir(air: number, empty: boolean, suit: Suit, moving: boolean, dt: number): { air: number; empty: boolean } {
  if (empty) {
    const next = Math.min(1, air + AIR_REFILL * dt);
    return { air: next, empty: next < AIR_RESUME };
  }
  const next = Math.max(0, air - airDrain(suit, moving) * dt);
  // a hair of tolerance so rounding never leaves a last invisible sliver of air
  return { air: next, empty: next <= 1e-9 };
}
