// A few hard facts for the animals where the figure is well known: the longest length and the
// conservation category on the IUCN Red List. An animal with no entry simply shows no fact strip.
// Red List categories change as the animals are re-assessed, so the page links to the live list.
// Keyed by the animal's address (see speciesPages.ts).

export type Status = "LC" | "NT" | "VU" | "EN" | "CR";
export type Facts = { maxM?: number; status?: Status };

export const STATUSES: readonly Status[] = ["LC", "NT", "VU", "EN", "CR"];

export const FACT_SHEET: Readonly<Record<string, Facts>> = {
  "blue-whale": { maxM: 30, status: "EN" },
  "whale-shark": { maxM: 18, status: "EN" },
  "great-white-shark": { maxM: 6, status: "VU" },
  "hammerhead-shark": { maxM: 6, status: "CR" },
  "manta-ray": { maxM: 7, status: "EN" },
  "shortfin-mako": { maxM: 4, status: "EN" },
  "thresher-shark": { maxM: 6, status: "VU" },
  "tiger-shark": { status: "NT" },
  "bull-shark": { status: "VU" },
  "blue-shark": { status: "NT" },
  "sperm-whale": { maxM: 16, status: "VU" },
  sunfish: { maxM: 3, status: "VU" },
  "pink-river-dolphin": { maxM: 2.5, status: "EN" },
  "giant-squid": { maxM: 13, status: "LC" },
  oarfish: { maxM: 8, status: "LC" },
  "leafy-sea-dragon": { maxM: 0.35, status: "NT" },
  clownfish: { maxM: 0.11, status: "LC" },
  "blue-tang": { maxM: 0.31, status: "LC" },
  "moorish-idol": { maxM: 0.23, status: "LC" },
  "mahi-mahi": { maxM: 2, status: "LC" },
  "cookiecutter-shark": { maxM: 0.5, status: "LC" },
  blobfish: { maxM: 0.3 },
  "giant-isopod": { maxM: 0.5 },
};

/** The length as the number to show and its unit: under a metre it is centimetres. */
export function sizeText(m: number): { n: string; unit: "m" | "cm" } {
  return m < 1 ? { n: String(Math.round(m * 100)), unit: "cm" } : { n: String(Math.round(m * 10) / 10), unit: "m" };
}
