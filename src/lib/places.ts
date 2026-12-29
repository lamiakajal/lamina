// The seas the live card can show. The id is what travels in the address, so only these four are ever asked for.
export const PLACES = [
  { id: "na", lat: 32, lon: -40 },
  { id: "bob", lat: 15, lon: 88 },
  { id: "mar", lat: 11.35, lon: 142.2 },
  { id: "ct", lat: -2, lon: 125 },
] as const;

export type PlaceId = (typeof PLACES)[number]["id"];
export const DEFAULT_PLACE: PlaceId = "na";

export const isPlaceId = (v: unknown): v is PlaceId => PLACES.some((p) => p.id === v);

/** Open-Meteo marine forecast address for a place. */
export function marineUrl(id: PlaceId): string {
  const p = PLACES.find((x) => x.id === id) ?? PLACES[0];
  return `https://marine-api.open-meteo.com/v1/marine?latitude=${p.lat}&longitude=${p.lon}&current=sea_surface_temperature,wave_height`;
}
