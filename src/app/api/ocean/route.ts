import { NextResponse } from "next/server";
import { DEFAULT_PLACE, isPlaceId, marineUrl } from "@/lib/places";

export const runtime = "nodejs";

// The numbers come from Open-Meteo's marine model (Copernicus Marine, ECMWF) and are kept for half an hour,
// so visitors never hit Open-Meteo directly. Only the places in src/lib/places.ts can be asked for.
const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : null);

export async function GET(req: Request) {
  const asked = new URL(req.url).searchParams.get("place");
  const place = asked === null ? DEFAULT_PLACE : isPlaceId(asked) ? asked : null;
  if (!place) return NextResponse.json({ ok: false }, { status: 400 });
  try {
    const res = await fetch(marineUrl(place), { next: { revalidate: 1800 }, signal: AbortSignal.timeout(6000) });
    if (!res.ok) throw new Error(`upstream ${res.status}`);
    const data = (await res.json()) as { current?: Record<string, unknown> };
    const sst = num(data.current?.sea_surface_temperature);
    const wave = num(data.current?.wave_height);
    if (sst === null && wave === null) throw new Error("no values");
    return NextResponse.json(
      { ok: true, sst, wave },
      { headers: { "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=3600" } },
    );
  } catch {
    return NextResponse.json({ ok: false }, { status: 502 });
  }
}
