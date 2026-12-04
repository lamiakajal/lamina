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
  // animal cards, keyed by the English name; anything missing stays English
  species?: Record<string, { name: string; note: string }>;
};
