import { NextResponse } from "next/server";

export const runtime = "nodejs";

// One fixed spot in the open North Atlantic. The numbers come from Open-Meteo's marine model
// (Copernicus Marine, ECMWF) and are kept for half an hour, so visitors never hit Open-Meteo directly.
const LAT = 32;
const LON = -40;
const URL_ = `https://marine-api.open-meteo.com/v1/marine?latitude=${LAT}&longitude=${LON}&current=sea_surface_temperature,wave_height`;

const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : null);

export async function GET() {
  try {
    const res = await fetch(URL_, { next: { revalidate: 1800 }, signal: AbortSignal.timeout(6000) });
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
