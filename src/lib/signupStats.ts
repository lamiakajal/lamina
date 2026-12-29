// Numbers for the admin page, worked out from the sign-ups themselves. No tracking, nothing new is stored.
// Days are counted in UTC, to match the way the dates are stored.

export type Row = { role: string; createdAt: Date | string };

export type Stats = {
  last7: number;
  last30: number;
  perDay: { day: string; n: number }[]; // oldest first, one entry for each of the last `days` days, zeros included
  byRole: { role: string; n: number }[]; // most common first
  busiest: number; // the highest single day, for scaling a chart
};

const DAY = 86_400_000;
const key = (ms: number) => new Date(ms).toISOString().slice(0, 10);

export function signupStats(rows: Row[], now: Date = new Date(), days = 14): Stats {
  const today = Math.floor(now.getTime() / DAY) * DAY;
  const counts = new Map<string, number>();
  const roles = new Map<string, number>();
  let last7 = 0;
  let last30 = 0;

  for (const r of rows) {
    const t = new Date(r.createdAt).getTime();
    if (Number.isNaN(t)) continue;
    const ago = Math.floor((today - Math.floor(t / DAY) * DAY) / DAY); // 0 is today
    if (ago >= 0 && ago < 7) last7++;
    if (ago >= 0 && ago < 30) last30++;
    counts.set(key(t), (counts.get(key(t)) ?? 0) + 1);
    roles.set(r.role, (roles.get(r.role) ?? 0) + 1);
  }

  const perDay = Array.from({ length: days }, (_, i) => {
    const day = key(today - (days - 1 - i) * DAY);
    return { day, n: counts.get(day) ?? 0 };
  });

  return {
    last7,
    last30,
    perDay,
    byRole: [...roles].map(([role, n]) => ({ role, n })).sort((a, b) => b.n - a.n || a.role.localeCompare(b.role)),
    busiest: Math.max(1, ...perDay.map((d) => d.n)),
  };
}
