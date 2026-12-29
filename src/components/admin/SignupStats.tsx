import type { Stats } from "@/lib/signupStats";

const tile = "rounded-2xl border border-white/15 bg-white/5 p-5";

/** Four numbers, a 14-day bar chart and the roles, drawn on the server as plain SVG and HTML. */
export default function SignupStats({ stats, total }: { stats: Stats; total: number }) {
  const W = 560;
  const H = 120;
  const gap = 6;
  const bar = (W - gap * (stats.perDay.length - 1)) / stats.perDay.length;
  const topRole = stats.byRole[0]?.n ?? 1;

  return (
    <section aria-label="Sign-up numbers" className="mt-8 grid gap-4 lg:grid-cols-[1fr_1.4fr]">
      <div className="grid grid-cols-3 gap-3">
        {[
          ["All time", total],
          ["Last 30 days", stats.last30],
          ["Last 7 days", stats.last7],
        ].map(([label, n]) => (
          <div key={label} className={tile}>
            <p className="font-display text-4xl">{n}</p>
            <p className="mt-1 text-xs text-pearl/75">{label}</p>
          </div>
        ))}
        <div className={`${tile} col-span-3`}>
          <p className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-pearl/75">Who joins</p>
          <ul className="mt-3 space-y-2 text-sm">
            {stats.byRole.map((r) => (
              <li key={r.role} className="grid grid-cols-[6rem_1fr_2rem] items-center gap-3">
                <span className="truncate">{r.role}</span>
                <span className="h-2 rounded-full bg-white/10">
                  <span className="block h-2 rounded-full bg-aqua" style={{ width: `${(r.n / topRole) * 100}%` }} />
                </span>
                <span className="text-end text-pearl/80">{r.n}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className={tile}>
        <p className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-pearl/75">Sign-ups per day, last {stats.perDay.length} days (UTC)</p>
        <svg viewBox={`0 0 ${W} ${H + 22}`} role="img" aria-label={`Sign-ups per day: ${stats.perDay.map((d) => `${d.day} ${d.n}`).join(", ")}`} className="mt-4 w-full">
          {stats.perDay.map((d, i) => {
            const h = d.n === 0 ? 2 : Math.max(4, (d.n / stats.busiest) * H);
            const x = i * (bar + gap);
            return (
              <g key={d.day}>
                <rect x={x} y={H - h} width={bar} height={h} rx={3} fill={d.n === 0 ? "rgba(255,255,255,0.18)" : "#6fe3d4"} />
                {d.n > 0 && (
                  <text x={x + bar / 2} y={H - h - 5} textAnchor="middle" fontSize="11" fill="#e8f3f5">
                    {d.n}
                  </text>
                )}
                {(i === 0 || i === stats.perDay.length - 1 || i === Math.floor(stats.perDay.length / 2)) && (
                  <text x={x + bar / 2} y={H + 16} textAnchor="middle" fontSize="10" fill="rgba(232,243,245,0.7)">
                    {d.day.slice(5)}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    </section>
  );
}
