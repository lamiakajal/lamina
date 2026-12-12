// Real 3D models (.glb files in public/models). The list lives in models.json, see docs/MODELS.md.
import manifest from "./models.json";

export type ModelEntry = {
  /** file name in public/models, without .glb */
  file: string;
  /** zone 0 to 4 */
  zone: number;
  /** how many to put in the water */
  count?: number;
  /** length of the animal in world units (a shark of 8 is big, a fish of 1 is small) */
  length?: number;
  /** turn the model if it swims sideways: 0, 90, 180 or 270 degrees */
  turn?: number;
  speed?: number;
  rx?: number;
  rz?: number;
  cz?: number;
  spreadY?: number;
  /** who made it and under which licence, kept here so it is not forgotten */
  credit?: string;
};

export const MODELS = (manifest as { models: ModelEntry[] }).models;
