// "Today in the ocean": one animal and one fact that change every day, the same for everyone.
// Pure functions, so they can be tested. The day is counted in UTC so the whole world switches together.

export const dayNumber = (d: Date) => Math.floor(d.getTime() / 86_400_000);

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

/**
 * Which item of `count` to show on `day`. A step that shares no factor with the count walks through every
 * item once before repeating, but jumps around instead of going down the list in order.
 */
export function dailyIndex(day: number, count: number, salt = 0): number {
  if (count <= 1) return 0;
  const stride = [31, 29, 23, 19, 17, 13, 11, 7, 5, 3].find((s) => gcd(s, count) === 1) ?? 1;
  return (((day * stride + salt) % count) + count) % count;
}

type Range = { from: number; to: number };
const mid = (r: Range) => (r.from + r.to) / 2;

/** How many metres deeper the second layer sits than the first (negative when it is shallower), rounded to 10. */
export const depthGap = (a: Range, b: Range) => Math.round((mid(b) - mid(a)) / 10) * 10;
