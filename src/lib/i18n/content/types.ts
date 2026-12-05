// What can be translated beyond the interface: the story of each zone, and the animal cards.
export const ZONE_IDS = ["sunlight", "twilight", "midnight", "abyss", "hadal"] as const;
export type ZoneId = (typeof ZONE_IDS)[number];

export type ZoneText = {
  title: string;
  kicker: string;
  body: string;
  light: string;
  pressure: string;
  temperature: string;
  fact: string;
};

export type Content = {
  zones: Record<ZoneId, ZoneText>;
};

// animal names and notes, keyed by the English name; anything missing stays English
export type SpeciesText = Record<string, { name: string; note: string }>;
export type SpeciesPack = Partial<Record<"bn" | "zh" | "ar" | "ur" | "it" | "de", SpeciesText>>;
