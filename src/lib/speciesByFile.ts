// Looks an animal up by the name of its picture, for the tap card and the submarine camera.
import { LEGENDS, ZONES, type Species } from "./zones";

export type Info = Species & { zoneId: string; legend: boolean };

export const BY_FILE: ReadonlyMap<string, Info> = (() => {
  const map = new Map<string, Info>();
  for (const z of ZONES) {
    for (const s of z.species) if (s.file && !map.has(s.file)) map.set(s.file, { ...s, zoneId: z.id, legend: false });
  }
  for (const s of LEGENDS) if (s.file) map.set(s.file, { ...s, zoneId: "", legend: true });
  return map;
})();
