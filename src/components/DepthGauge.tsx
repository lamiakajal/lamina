import { chartX, MAX_DEPTH } from "@/lib/telemetry";
import { ZONES } from "@/lib/zones";

const fmt = new Intl.NumberFormat("en-US");

/**
 * A bar from the surface to 11,000 m with the five layers on it and the part where this animal lives lit up.
 * Drawn on the server, so it needs no script. The top layers get more room, as on the live chart.
 */
export default function DepthGauge({ from, to, label, activeZone }: { from: number; to: number; label: string; activeZone: number }) {
  const W = 320;
  const x = (d: number) => chartX(d) * W;
  return (
    <figure dir="ltr" className="mt-6">
      <svg viewBox={`0 0 ${W} 46`} role="img" aria-label={label} className="w-full max-w-md">
        {ZONES.map((z, i) => (
          <rect key={z.id} x={x(z.from)} y="8" width={Math.max(0, x(z.to) - x(z.from) - 1)} height="16" rx="3" fill="#fff" fillOpacity={i === activeZone ? 0.22 : 0.08} />
        ))}
        <rect x={x(from)} y="8" width={Math.max(3, x(Math.min(to, MAX_DEPTH)) - x(from))} height="16" rx="3" fill="#6fe3d4" />
        {[0, 200, 1000, 4000, 11000].map((d) => (
          <text key={d} x={x(d)} y="40" fill="#fff" fillOpacity=".65" fontSize="8" textAnchor={d === 0 ? "start" : d === MAX_DEPTH ? "end" : "middle"}>
            {d === 0 ? "0" : `${fmt.format(d)} m`}
          </text>
        ))}
      </svg>
    </figure>
  );
}
