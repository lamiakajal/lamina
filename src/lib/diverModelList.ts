import raw from "./diverModels.json";

export type DiverModelEntry = {
  /** File name in public/models, without .glb */
  file: string;
  /** Body length as a share of the shorter screen side */
  size: number;
  credit: string;
  creditName: string;
  creditUrl: string;
};

/** Real 3D models for the diver. A missing entry means the drawn diver is used. */
export const DIVER_MODELS = raw as { male: DiverModelEntry | null; female: DiverModelEntry | null };
