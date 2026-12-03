// Photo-only animals: they appear once their file is in public/creatures (no drawn fallback).
// `mode: alpha` blends normally (every cut-out); `additive` is for glow-only effects.
export type Species = {
  file: string;
  mode: "alpha" | "additive";
  zone: number;
  count: number;
  height?: number; // world height (tall animals)
  length?: number; // world width (long fish); wins over height
  speed: number;
  rx: number;
  rz: number;
  cz: number;
  spreadY: number;
  spreadA?: number;
  dir?: 1 | -1;
  flip?: boolean;
  pulse?: number;
  fixed?: boolean;
  seed?: number;
};

export const SPECIES: Species[] = [
  // sunlight: open water
  { file: "mahi-mahi", mode: "alpha", zone: 0, count: 4, length: 2.2, speed: 0.2, rx: 12, rz: 6, cz: -6, spreadY: 6, spreadA: 0.8 },
  { file: "hammerhead-shark", mode: "alpha", zone: 0, count: 2, length: 4.6, speed: 0.09, rx: 15, rz: 8, cz: -9, spreadY: 5, spreadA: 2.5, dir: -1 },
  { file: "sea-turtle", mode: "alpha", zone: 0, count: 3, length: 3.2, speed: 0.07, rx: 10, rz: 5, cz: -5, spreadY: 4, spreadA: 3 },
  { file: "whale-shark", mode: "alpha", zone: 0, count: 1, length: 9, speed: 0.04, rx: 16, rz: 8, cz: -12, spreadY: 3, spreadA: 0.1, dir: -1 },
  { file: "dolphin", mode: "alpha", zone: 0, count: 3, length: 3.4, speed: 0.13, rx: 15, rz: 7, cz: -8, spreadY: 5, spreadA: 0.7 },
  // sunlight: reef fish
  { file: "clownfish", mode: "alpha", zone: 0, count: 6, length: 0.9, speed: 0.1, rx: 8, rz: 4, cz: -3, spreadY: 4, spreadA: 1.5 },
  { file: "blue-tang", mode: "alpha", zone: 0, count: 8, length: 1.1, speed: 0.12, rx: 9, rz: 5, cz: -4, spreadY: 5, spreadA: 1, dir: -1 },
  { file: "moorish-idol", mode: "alpha", zone: 0, count: 4, length: 1, speed: 0.09, rx: 8, rz: 4, cz: -4, spreadY: 4, spreadA: 2 },
  { file: "mandarin-fish", mode: "alpha", zone: 0, count: 3, length: 0.8, speed: 0.07, rx: 7, rz: 4, cz: -3, spreadY: 3, spreadA: 2.4, dir: -1 },
  { file: "flame-angelfish", mode: "alpha", zone: 0, count: 4, length: 0.9, speed: 0.08, rx: 8, rz: 4, cz: -3, spreadY: 4, spreadA: 2 },
  { file: "royal-gramma", mode: "alpha", zone: 0, count: 8, length: 0.8, speed: 0.11, rx: 9, rz: 5, cz: -5, spreadY: 5, spreadA: 1, dir: -1 },
  { file: "emperor-angelfish", mode: "alpha", zone: 0, count: 3, length: 1.3, speed: 0.07, rx: 9, rz: 5, cz: -4, spreadY: 4, spreadA: 2.8 },
  { file: "copperband-butterflyfish", mode: "alpha", zone: 0, count: 5, length: 0.95, speed: 0.09, rx: 8, rz: 4, cz: -4, spreadY: 4, spreadA: 1.6 },
  // sunlight: sharks, marine mammals and a few big hunters
  { file: "great-white-shark", mode: "alpha", zone: 0, count: 1, length: 5.2, speed: 0.1, rx: 16, rz: 8, cz: -9, spreadY: 5, spreadA: 2.5 },
  { file: "tiger-shark", mode: "alpha", zone: 0, count: 1, length: 4.6, speed: 0.08, rx: 15, rz: 8, cz: -9, spreadY: 5, spreadA: 2.8, dir: -1 },
  { file: "bull-shark", mode: "alpha", zone: 0, count: 1, length: 3.8, speed: 0.09, rx: 14, rz: 7, cz: -8, spreadY: 5, spreadA: 2.2 },
  { file: "shortfin-mako", mode: "alpha", zone: 0, count: 1, length: 3.4, speed: 0.2, rx: 15, rz: 7, cz: -8, spreadY: 5, spreadA: 1.6, dir: -1 },
  { file: "nurse-shark", mode: "alpha", zone: 0, count: 1, length: 3.6, speed: 0.05, rx: 13, rz: 7, cz: -8, spreadY: 3, spreadA: 3 },
  { file: "thresher-shark", mode: "alpha", zone: 0, count: 1, length: 4, speed: 0.12, rx: 14, rz: 7, cz: -8, spreadY: 5, spreadA: 2 },
  { file: "pink-river-dolphin", mode: "alpha", zone: 0, count: 2, length: 3, speed: 0.11, rx: 13, rz: 6, cz: -7, spreadY: 4, spreadA: 1.2, dir: -1 },
  { file: "california-sea-lion", mode: "alpha", zone: 0, count: 2, length: 2.6, speed: 0.12, rx: 12, rz: 6, cz: -6, spreadY: 4, spreadA: 1.8 },
  { file: "common-octopus", mode: "alpha", zone: 0, count: 1, length: 2.2, speed: 0.05, rx: 9, rz: 5, cz: -5, spreadY: 3, spreadA: 2.4, dir: -1, pulse: 0.04 },
  { file: "leafy-sea-dragon", mode: "alpha", zone: 0, count: 1, length: 1.8, speed: 0.02, rx: 8, rz: 4, cz: -4, spreadY: 3, spreadA: 2.4, flip: false, pulse: 0.02 },
  { file: "orca", mode: "alpha", zone: 0, count: 1, length: 6.4, speed: 0.07, rx: 16, rz: 8, cz: -11, spreadY: 4, spreadA: 2, dir: -1 },
  // twilight
  { file: "swordfish", mode: "alpha", zone: 1, count: 3, length: 3.8, speed: 0.17, rx: 14, rz: 7, cz: -7, spreadY: 5, spreadA: 1.5 },
  { file: "sunfish", mode: "alpha", zone: 1, count: 1, length: 2.4, speed: 0.04, rx: 9, rz: 5, cz: -6, spreadY: 3, spreadA: 0.1, dir: -1 },
  { file: "blue-whale", mode: "alpha", zone: 0.5, count: 1, length: 14, speed: 0.025, rx: 16, rz: 8, cz: -16, spreadY: 2, spreadA: 0.1 },
  { file: "hatchetfish", mode: "alpha", zone: 1, count: 26, length: 0.95, speed: 0.1, rx: 10, rz: 5, cz: -5, spreadY: 7, spreadA: 1.2 },
  { file: "oarfish", mode: "alpha", zone: 1, count: 1, length: 8, speed: 0.03, rx: 9, rz: 5, cz: -8, spreadY: 3, spreadA: 0.1, dir: -1 },
  // twilight additions
  { file: "opah", mode: "alpha", zone: 1, count: 3, length: 2.2, speed: 0.06, rx: 10, rz: 5, cz: -5, spreadY: 5, spreadA: 2.2 },
  { file: "blue-shark", mode: "alpha", zone: 1, count: 2, length: 4.2, speed: 0.1, rx: 14, rz: 7, cz: -8, spreadY: 5, spreadA: 2.5, dir: -1 },
  { file: "lancetfish", mode: "alpha", zone: 1, count: 4, length: 2.4, speed: 0.1, rx: 10, rz: 5, cz: -5, spreadY: 6, spreadA: 1.6 },
  { file: "firefly-squid", mode: "alpha", zone: 1, count: 10, length: 1.2, speed: 0.08, rx: 9, rz: 4, cz: -4, spreadY: 7, spreadA: 1.4, dir: -1 },
  { file: "crystal-jelly", mode: "alpha", zone: 1, count: 4, height: 2.2, speed: 0.03, rx: 8, rz: 4, cz: -5, spreadY: 7, spreadA: 4, flip: false, pulse: 0.05 },
  { file: "siphonophore", mode: "alpha", zone: 1, count: 2, length: 6, speed: 0.03, rx: 9, rz: 5, cz: -7, spreadY: 4, spreadA: 2, dir: -1 },
  // midnight
  { file: "viperfish", mode: "alpha", zone: 2, count: 8, length: 2.6, speed: 0.08, rx: 10, rz: 5, cz: -6, spreadY: 6, spreadA: 2, dir: -1 },
  { file: "fangtooth", mode: "alpha", zone: 2, count: 9, length: 1.6, speed: 0.07, rx: 8, rz: 4, cz: -4, spreadY: 7, spreadA: 2 },
  { file: "giant-squid", mode: "alpha", zone: 2, count: 1, length: 9, speed: 0.02, rx: 8, rz: 4, cz: -10, spreadY: 2, spreadA: 0.1, pulse: 0.03 },
  // midnight additions
  { file: "barreleye-fish", mode: "alpha", zone: 2, count: 5, length: 1.7, speed: 0.06, rx: 9, rz: 4, cz: -4, spreadY: 7, spreadA: 2.2, dir: -1 },
  { file: "black-dragonfish", mode: "alpha", zone: 2, count: 5, length: 3.2, speed: 0.08, rx: 10, rz: 5, cz: -5, spreadY: 7, spreadA: 2 },
  { file: "blobfish", mode: "alpha", zone: 2, count: 4, length: 1.5, speed: 0.04, rx: 8, rz: 4, cz: -4, spreadY: 6, spreadA: 2.5, dir: -1 },
  { file: "black-swallower", mode: "alpha", zone: 2, count: 5, length: 1.6, speed: 0.06, rx: 8, rz: 4, cz: -4, spreadY: 7, spreadA: 2.4 },
  { file: "cookiecutter-shark", mode: "alpha", zone: 2, count: 4, length: 1.7, speed: 0.09, rx: 10, rz: 5, cz: -5, spreadY: 6, spreadA: 2, dir: -1 },
  { file: "comb-jelly", mode: "alpha", zone: 2, count: 5, length: 1.5, speed: 0.03, rx: 8, rz: 4, cz: -4, spreadY: 8, spreadA: 3.5, flip: false, pulse: 0.04 },
  { file: "sperm-whale", mode: "alpha", zone: 2, count: 1, length: 11, speed: 0.025, rx: 14, rz: 7, cz: -12, spreadY: 3, spreadA: 0.1, dir: -1 },
  // abyss
  { file: "dumbo-octopus", mode: "alpha", zone: 3, count: 8, length: 1.8, speed: 0.04, rx: 9, rz: 5, cz: -5, spreadY: 6, spreadA: 3, flip: false, pulse: 0.07 },
  { file: "grenadier", mode: "alpha", zone: 3, count: 8, length: 3.6, speed: 0.05, rx: 10, rz: 5, cz: -5, spreadY: 6, spreadA: 2, dir: -1 },
  // abyss additions
  { file: "tripod-fish", mode: "alpha", zone: 3, count: 4, length: 2.4, speed: 0.05, rx: 9, rz: 4, cz: -4, spreadY: 6, spreadA: 2 },
  { file: "ghost-shark", mode: "alpha", zone: 3, count: 4, length: 2.8, speed: 0.07, rx: 10, rz: 5, cz: -5, spreadY: 6, spreadA: 2.2, dir: -1 },
  { file: "sea-cucumber-swimming", mode: "alpha", zone: 3, count: 5, length: 1.6, speed: 0.03, rx: 8, rz: 4, cz: -4, spreadY: 7, spreadA: 3, flip: false, pulse: 0.05 },
  { file: "bony-eared-assfish", mode: "alpha", zone: 3, count: 5, length: 1.8, speed: 0.04, rx: 8, rz: 4, cz: -4, spreadY: 6, spreadA: 2.4 },
  { file: "footballfish", mode: "alpha", zone: 3, count: 4, length: 1.8, speed: 0.04, rx: 8, rz: 4, cz: -4, spreadY: 6, spreadA: 2.6, dir: -1 },
  { file: "giant-isopod", mode: "alpha", zone: 3, count: 4, length: 1.6, speed: 0.03, rx: 8, rz: 4, cz: -4, spreadY: 5, spreadA: 2.8 },
  { file: "fanfin-anglerfish", mode: "alpha", zone: 3, count: 4, length: 1.5, speed: 0.04, rx: 8, rz: 4, cz: -4, spreadY: 7, spreadA: 2.4, dir: -1 },
  // hadal: many different animals, a couple of each, so nothing repeats too often
  { file: "cusk-eel", mode: "alpha", zone: 4, count: 2, length: 2.6, speed: 0.05, rx: 9, rz: 4, cz: -4, spreadY: 6, spreadA: 2 },
  { file: "hadal-sea-cucumber", mode: "alpha", zone: 4, count: 2, length: 1.3, speed: 0.02, rx: 9, rz: 4, cz: -4, spreadY: 6, spreadA: 3, flip: false, pulse: 0.03 },
  { file: "kermadec-snailfish", mode: "alpha", zone: 4, count: 2, length: 1.8, speed: 0.04, rx: 9, rz: 4, cz: -4, spreadY: 6, spreadA: 2.4, dir: -1 },
  { file: "eurythenes-amphipod", mode: "alpha", zone: 4, count: 2, length: 1.0, speed: 0.04, rx: 9, rz: 4, cz: -4, spreadY: 7, spreadA: 2.2 },
  { file: "abyssal-grenadier", mode: "alpha", zone: 4, count: 1, length: 3.2, speed: 0.05, rx: 9, rz: 4, cz: -4, spreadY: 6, spreadA: 2, dir: -1 },
  { file: "hadal-prawn", mode: "alpha", zone: 4, count: 2, length: 1.6, speed: 0.045, rx: 9, rz: 4, cz: -4, spreadY: 6, spreadA: 2.2 },
  { file: "hadal-eelpout", mode: "alpha", zone: 4, count: 1, length: 2.6, speed: 0.04, rx: 9, rz: 4, cz: -4, spreadY: 6, spreadA: 2 },
  { file: "faceless-cusk-eel", mode: "alpha", zone: 4, count: 1, length: 2.4, speed: 0.04, rx: 9, rz: 4, cz: -4, spreadY: 6, spreadA: 2, dir: -1 },
  { file: "hadal-scale-worm", mode: "alpha", zone: 4, count: 2, length: 1.7, speed: 0.02, rx: 9, rz: 4, cz: -4, spreadY: 7, spreadA: 2.4 },
  { file: "hadal-jellyfish", mode: "alpha", zone: 4, count: 1, length: 2.4, speed: 0.025, rx: 9, rz: 4, cz: -4, spreadY: 7, spreadA: 3, flip: false, pulse: 0.07 },
  { file: "hadal-anemone", mode: "alpha", zone: 4, count: 2, height: 1.4, speed: 0.008, rx: 9, rz: 4, cz: -4, spreadY: 5, spreadA: 3, flip: false, pulse: 0.02 },
  { file: "hadal-sea-lily", mode: "alpha", zone: 4, count: 2, height: 1.6, speed: 0.008, rx: 9, rz: 4, cz: -4, spreadY: 5, spreadA: 3, flip: false, pulse: 0.02 },
  { file: "hadal-brittle-star", mode: "alpha", zone: 4, count: 2, length: 1.4, speed: 0.015, rx: 9, rz: 4, cz: -4, spreadY: 6, spreadA: 3, flip: false, pulse: 0.03 },
  { file: "hadal-isopod", mode: "alpha", zone: 4, count: 1, length: 1.3, speed: 0.02, rx: 9, rz: 4, cz: -4, spreadY: 6, spreadA: 2.4 },
  { file: "hadal-glass-sponge", mode: "alpha", zone: 4, count: 2, height: 1.6, speed: 0.008, rx: 9, rz: 4, cz: -4, spreadY: 5, spreadA: 3, flip: false, pulse: 0.015 },
  { file: "predatory-tunicate", mode: "alpha", zone: 4, count: 1, length: 1.4, speed: 0.01, rx: 9, rz: 4, cz: -4, spreadY: 6, spreadA: 3, flip: false, pulse: 0.02 },
  // the top of the water, for the hero: what you would see floating near the surface
  { file: "sardine", mode: "alpha", zone: -0.48, count: 16, length: 1.2, speed: 0.2, rx: 12, rz: 6, cz: -4, spreadY: 4, spreadA: 0.8, fixed: true, seed: 101 },
  { file: "mahi-mahi", mode: "alpha", zone: -0.48, count: 3, length: 2.2, speed: 0.17, rx: 13, rz: 6, cz: -6, spreadY: 4, spreadA: 2, dir: -1, fixed: true, seed: 102 },
  { file: "yellow-snapper", mode: "alpha", zone: -0.48, count: 7, length: 1.4, speed: 0.14, rx: 11, rz: 6, cz: -5, spreadY: 4, spreadA: 1, dir: -1, fixed: true, seed: 103 },
  { file: "dolphin", mode: "alpha", zone: -0.48, count: 2, length: 3.2, speed: 0.12, rx: 14, rz: 7, cz: -8, spreadY: 3, spreadA: 2.5, fixed: true, seed: 104 },
  { file: "sea-turtle", mode: "alpha", zone: -0.48, count: 1, length: 3, speed: 0.05, rx: 9, rz: 5, cz: -5, spreadY: 2, spreadA: 0.1, fixed: true, seed: 105 },
  { file: "blue-tang", mode: "alpha", zone: -0.48, count: 5, length: 1, speed: 0.12, rx: 9, rz: 5, cz: -4, spreadY: 4, spreadA: 1.2, dir: -1, fixed: true, seed: 106 },
  { file: "clownfish", mode: "alpha", zone: -0.48, count: 4, length: 0.85, speed: 0.1, rx: 8, rz: 4, cz: -3, spreadY: 4, spreadA: 1.5, fixed: true, seed: 107 },
  // twilight: deep-water sharks and a glass-clear octopus
  { file: "megamouth-shark", mode: "alpha", zone: 1, count: 1, length: 5.4, speed: 0.05, rx: 14, rz: 7, cz: -9, spreadY: 5, spreadA: 2.5 },
  { file: "glass-octopus", mode: "alpha", zone: 1, count: 1, length: 2.2, speed: 0.03, rx: 8, rz: 4, cz: -5, spreadY: 4, spreadA: 2.5, dir: -1, pulse: 0.05 },
  // midnight: a sixgill shark
  { file: "sixgill-shark", mode: "alpha", zone: 2, count: 1, length: 4.2, speed: 0.04, rx: 12, rz: 6, cz: -8, spreadY: 5, spreadA: 2.4 },
  // legends (not real animals): a few of each, drifting slowly through every zone
  { file: "legend-mermaid", mode: "alpha", zone: 0, count: 1, length: 3.6, speed: 0.03, rx: 11, rz: 5, cz: -7, spreadY: 6, spreadA: 2.4, seed: 401, dir: -1 },
  { file: "legend-merfolk", mode: "alpha", zone: 0, count: 1, length: 3.4, speed: 0.032, rx: 12, rz: 5, cz: -8, spreadY: 6, spreadA: 2.4, seed: 402 },
  { file: "legend-merfolk", mode: "alpha", zone: 1, count: 1, length: 3.4, speed: 0.034, rx: 10, rz: 5, cz: -6, spreadY: 6, spreadA: 2.4, seed: 403, dir: -1 },
  { file: "legend-mermaid", mode: "alpha", zone: 1, count: 1, length: 3.6, speed: 0.028, rx: 11, rz: 5, cz: -7, spreadY: 6, spreadA: 2.4, seed: 404 },
  { file: "legend-siren", mode: "alpha", zone: 1, count: 1, length: 3.6, speed: 0.03, rx: 12, rz: 5, cz: -8, spreadY: 6, spreadA: 2.4, seed: 405, dir: -1 },
  { file: "legend-mermaid", mode: "alpha", zone: 2, count: 1, length: 3.8, speed: 0.032, rx: 10, rz: 5, cz: -6, spreadY: 6, spreadA: 2.4, seed: 406 },
  { file: "legend-siren", mode: "alpha", zone: 2, count: 1, length: 3.8, speed: 0.034, rx: 11, rz: 5, cz: -7, spreadY: 6, spreadA: 2.4, seed: 407, dir: -1 },
  { file: "legend-sea-dragon", mode: "alpha", zone: 2, count: 1, length: 4.2, speed: 0.028, rx: 12, rz: 5, cz: -8, spreadY: 6, spreadA: 2.4, seed: 408 },
  { file: "legend-siren", mode: "alpha", zone: 3, count: 1, length: 3.8, speed: 0.03, rx: 10, rz: 5, cz: -6, spreadY: 6, spreadA: 2.4, seed: 409, dir: -1 },
  { file: "legend-sea-dragon", mode: "alpha", zone: 3, count: 1, length: 4.4, speed: 0.032, rx: 11, rz: 5, cz: -7, spreadY: 6, spreadA: 2.4, seed: 410 },
  { file: "legend-merfolk", mode: "alpha", zone: 3, count: 1, length: 3.6, speed: 0.034, rx: 12, rz: 5, cz: -8, spreadY: 6, spreadA: 2.4, seed: 411, dir: -1 },
  { file: "legend-sea-dragon", mode: "alpha", zone: 4, count: 1, length: 4.6, speed: 0.028, rx: 10, rz: 5, cz: -6, spreadY: 6, spreadA: 2.4, seed: 412 },
  { file: "legend-siren", mode: "alpha", zone: 4, count: 1, length: 4, speed: 0.03, rx: 11, rz: 5, cz: -7, spreadY: 6, spreadA: 2.4, seed: 413, dir: -1 },
];
