export type Species = {
  name: string;
  latin: string;
  note: string;
  file?: string; // matches a photo in public/creatures, if one has been added
};

export type Zone = {
  id: string;
  name: string; // everyday name
  technical: string; // scientific name of the layer
  from: number; // metres
  to: number;
  title: string;
  kicker: string; // one line under the title
  body: string;
  light: string;
  pressure: string;
  temperature: string;
  fact: string;
  species: Species[];
};

export const ZONES: Zone[] = [
  {
    id: "sunlight",
    name: "Sunlight zone",
    technical: "Epipelagic",
    from: 0,
    to: 200,
    title: "Where the light lives",
    kicker: "Everything the ocean eats starts here.",
    body: "Sunlight reaches every corner of this layer, and almost all marine life depends on it. Tiny drifting plants called phytoplankton turn light into food, and the whole ocean feeds on them, one bite at a time. In open water there is nowhere to hide, so fish move in tight schools. Safety comes in numbers.",
    light: "Full sun, fading to about 1%",
    pressure: "1 to 21 atm",
    temperature: "Warm, up to about 30 °C",
    fact: "Tiny plankton in this layer produce about half of the oxygen in our atmosphere.",
    species: [
      { name: "Sardines", latin: "Sardina pilchardus", note: "Schools can hold thousands of fish moving as one.", file: "sardine" },
      { name: "Yellowtail snapper", latin: "Ocyurus chrysurus", note: "Hunts in loose schools above reefs and open sand.", file: "yellow-snapper" },
      { name: "Giant manta ray", latin: "Mobula birostris", note: "Wingspan can reach about 7 metres.", file: "manta-ray" },
      { name: "Mahi-mahi", latin: "Coryphaena hippurus", note: "Fast, colourful hunters that follow floating weed and debris.", file: "mahi-mahi" },
      { name: "Great hammerhead", latin: "Sphyrna mokarran", note: "The wide head carries sensors that pick up faint electric fields.", file: "hammerhead-shark" },
      { name: "Green sea turtle", latin: "Chelonia mydas", note: "Grazes on seagrass and can rest underwater for hours.", file: "sea-turtle" },
      { name: "Whale shark", latin: "Rhincodon typus", note: "The largest fish alive, and it feeds on plankton.", file: "whale-shark" },
      { name: "Bottlenose dolphin", latin: "Tursiops truncatus", note: "Uses clicks and whistles to find food and to talk to the pod.", file: "dolphin" },
      { name: "Clownfish", latin: "Amphiprion ocellaris", note: "Lives among anemone tentacles, and the sting does not harm it.", file: "clownfish" },
      { name: "Blue tang", latin: "Paracanthurus hepatus", note: "A sharp spine near the tail is its defence against hunters.", file: "blue-tang" },
      { name: "Moorish idol", latin: "Zanclus cornutus", note: "The long white fin on its back trails behind like a banner.", file: "moorish-idol" },
      { name: "Mandarin fish", latin: "Synchiropus splendidus", note: "The bright pattern is a warning: its slime tastes and smells foul.", file: "mandarin-fish" },
      { name: "Flame angelfish", latin: "Centropyge loricula", note: "A small reef angelfish that rarely strays far from shelter.", file: "flame-angelfish" },
      { name: "Royal gramma", latin: "Gramma loreto", note: "Often swims upside down beneath ledges and overhangs.", file: "royal-gramma" },
      { name: "Emperor angelfish", latin: "Pomacanthus imperator", note: "Young fish look completely different, with blue and white rings.", file: "emperor-angelfish" },
      { name: "Copperband butterflyfish", latin: "Chelmon rostratus", note: "Its long snout reaches food hidden deep in crevices.", file: "copperband-butterflyfish" },
      { name: "Blue whale", latin: "Balaenoptera musculus", note: "The largest animal known to have lived, up to about 30 metres long.", file: "blue-whale" },
      { name: "Mauve stinger", latin: "Pelagia noctiluca", note: "A drifting jelly of the upper water that glows when disturbed.", file: "pelagia-jelly" },
      { name: "Great white shark", latin: "Carcharodon carcharias", note: "The ocean's largest predatory fish, a powerful hunter that patrols seal colonies and open water.", file: "great-white-shark" },
      { name: "Tiger shark", latin: "Galeocerdo cuvier", note: "A striped, blunt-nosed hunter that eats almost anything, from turtles to seabirds.", file: "tiger-shark" },
      { name: "Bull shark", latin: "Carcharhinus leucas", note: "A stocky shark that can swim far up rivers because it tolerates fresh water.", file: "bull-shark" },
      { name: "Shortfin mako", latin: "Isurus oxyrinchus", note: "The fastest shark, a streamlined hunter that can reach about 70 km/h in short bursts.", file: "shortfin-mako" },
      { name: "Nurse shark", latin: "Ginglymostoma cirratum", note: "A slow, nocturnal bottom-dweller that sucks up crabs and fish with whisker-like barbels.", file: "nurse-shark" },
      { name: "Thresher shark", latin: "Alopias vulpinus", note: "Its tail is as long as its body, used to whip and stun schools of fish.", file: "thresher-shark" },
      { name: "Amazon river dolphin", latin: "Inia geoffrensis", note: "The pink dolphin, a river species that lives in the Amazon basin rather than the open sea.", file: "pink-river-dolphin" },
      { name: "California sea lion", latin: "Zalophus californianus", note: "A playful, noisy marine mammal that hunts fish and squid in coastal waters.", file: "california-sea-lion" },
      { name: "Common octopus", latin: "Octopus vulgaris", note: "A clever shape-shifter that changes colour and texture in a fraction of a second.", file: "common-octopus" },
      { name: "Leafy sea dragon", latin: "Phycodurus eques", note: "A relative of the seahorse, dressed in leaf-like fronds that make it look like drifting kelp.", file: "leafy-sea-dragon" },
      { name: "Orca", latin: "Orcinus orca", note: "Also called the killer whale. It is the largest dolphin and hunts in family groups.", file: "orca" },
    ],
  },
  {
    id: "twilight",
    name: "Twilight zone",
    technical: "Mesopelagic",
    from: 200,
    to: 1000,
    title: "The last blue",
    kicker: "A glow so faint your eyes would barely notice it.",
    body: "Only a faint blue glow survives. Many animals here have mirrored sides, and some make their own light to hide their silhouettes from hunters below. Every night, millions of them rise toward the surface to feed and sink again at dawn.",
    light: "A faint blue glow",
    pressure: "21 to 101 atm",
    temperature: "Falling from about 20 °C to 4 °C",
    fact: "The nightly rise of animals from this layer is the largest animal migration on Earth, measured by weight.",
    species: [
      { name: "Bluefin tuna", latin: "Thunnus thynnus", note: "Can keep its body warmer than the water around it.", file: "bluefin-tuna" },
      { name: "Lanternfish", latin: "Myctophidae", note: "Among the most abundant fish on the planet.", file: "lanternfish" },
      { name: "Swordfish", latin: "Xiphias gladius", note: "Uses its bill to slash through schools of prey.", file: "swordfish" },
      { name: "Ocean sunfish", latin: "Mola mola", note: "Dives hundreds of metres to feed on jellyfish.", file: "sunfish" },
      { name: "Hatchetfish", latin: "Argyropelecus", note: "Glows from underneath to cancel out its own shadow.", file: "hatchetfish" },
      { name: "Opah", latin: "Lampris guttatus", note: "A warm-blooded fish: it heats its blood to hunt in cold water.", file: "opah" },
      { name: "Blue shark", latin: "Prionace glauca", note: "Slim ocean wanderer that dives into the twilight zone to feed.", file: "blue-shark" },
      { name: "Longnose lancetfish", latin: "Alepisaurus ferox", note: "A sail-finned ambush hunter with a very wide diet.", file: "lancetfish" },
      { name: "Firefly squid", latin: "Watasenia scintillans", note: "Covered in tiny blue light organs that flash in patterns.", file: "firefly-squid" },
      { name: "Crystal jelly", latin: "Aequorea victoria", note: "Glass-clear; the glow around its rim led to a famous fluorescent protein.", file: "crystal-jelly" },
      { name: "Siphonophore", latin: "Praya", note: "A drifting colony of many animals working as one, and among the longest creatures alive.", file: "siphonophore" },
      { name: "Oarfish", latin: "Regalecus glesne", note: "The longest bony fish, sometimes over 8 metres.", file: "oarfish" },
      { name: "Megamouth shark", latin: "Megachasma pelagios", note: "A rare, gentle giant with a huge mouth that filters plankton, first found in 1976.", file: "megamouth-shark" },
      { name: "Glass octopus", latin: "Vitreledonella richardi", note: "Almost fully transparent, so only its eyes and digestive gland are easy to see.", file: "glass-octopus" },
    ],
  },
  {
    id: "midnight",
    name: "Midnight zone",
    technical: "Bathypelagic",
    from: 1000,
    to: 4000,
    title: "No sunlight at all",
    kicker: "The only light is living light.",
    body: "Below 1,000 metres the sun never reaches. The water hovers around 4 °C, and the only light comes from animals themselves, a glow called bioluminescence. Jellies pulse softly in the dark, and anglerfish dangle a lure that shines thanks to bacteria living inside it.",
    light: "None. Only bioluminescence",
    pressure: "101 to 401 atm",
    temperature: "About 4 °C",
    fact: "In a long study in Monterey Bay, off California, about three quarters of the animals seen in open water made their own light.",
    species: [
      { name: "Atolla jellyfish", latin: "Atolla wyvillei", note: "When attacked it flashes a ring of blue light as an alarm.", file: "atolla-jelly" },
      { name: "Anglerfish", latin: "Melanocetus johnsonii", note: "The glowing lure draws prey toward the mouth.", file: "anglerfish" },
      { name: "Viperfish", latin: "Chauliodus", note: "Its teeth are so long they do not fit inside the closed mouth.", file: "viperfish" },
      { name: "Fangtooth", latin: "Anoplogaster cornuta", note: "Teeth that look far too big for its small body.", file: "fangtooth" },
      { name: "Giant squid", latin: "Architeuthis dux", note: "Its eyes can be as wide as a dinner plate.", file: "giant-squid" },
      { name: "Barreleye", latin: "Macropinna microstoma", note: "Its head is a clear dome, and its green eyes can swivel upward inside it.", file: "barreleye-fish" },
      { name: "Black dragonfish", latin: "Idiacanthus atlanticus", note: "A jet-black hunter with a chin barbel and glassy fangs.", file: "black-dragonfish" },
      { name: "Blobfish", latin: "Psychrolutes marcidus", note: "Soft and gelatinous; out of the deep it loses its shape, but down here it looks like a normal fish.", file: "blobfish" },
      { name: "Black swallower", latin: "Chiasmodon niger", note: "Its stretchy stomach can hold a fish bigger than itself.", file: "black-swallower" },
      { name: "Cookiecutter shark", latin: "Isistius brasiliensis", note: "Takes round, cookie-shaped bites out of whales, tuna and even submarines.", file: "cookiecutter-shark" },
      { name: "Comb jelly", latin: "Ctenophora", note: "Beating rows of tiny hairs scatter light into rainbows.", file: "comb-jelly" },
      { name: "Sperm whale", latin: "Physeter macrocephalus", note: "Dives past 1,000 metres on a single breath to hunt squid.", file: "sperm-whale" },
      { name: "Bluntnose sixgill shark", latin: "Hexanchus griseus", note: "An ancient shark with six gill slits instead of five, rising from the deep at night to feed.", file: "sixgill-shark" },
    ],
  },
  {
    id: "abyss",
    name: "The abyss",
    technical: "Abyssopelagic",
    from: 4000,
    to: 6000,
    title: "The long dark",
    kicker: "Slow, cold, and patient.",
    body: "Food is scarce, so life here is slow and efficient. Most of it arrives as marine snow, a steady drift of dead plankton and debris from far above. Gulper eels, with huge hinged mouths and whip-like tails tipped with a faint light, wait for whatever comes by.",
    light: "None",
    pressure: "401 to 601 atm",
    temperature: "About 2 °C",
    fact: "Marine snow can take weeks to sink from the surface to this depth.",
    species: [
      { name: "Gulper eel", latin: "Eurypharynx pelecanoides", note: "A huge, loose mouth lets it swallow prey nearly its own size.", file: "gulper-eel" },
      { name: "Vampire squid", latin: "Vampyroteuthis infernalis", note: "Spreads its webbed arms like a cloak when threatened.", file: "vampire-squid" },
      { name: "Dumbo octopus", latin: "Grimpoteuthis", note: "Flaps ear-like fins to hover just above the seafloor.", file: "dumbo-octopus" },
      { name: "Abyssal grenadier", latin: "Coryphaenoides armatus", note: "A common scavenger on the deep plains.", file: "grenadier" },
      { name: "Tripod fish", latin: "Bathypterois", note: "Stands on stilt-like fins and faces the current, waiting for food to drift in.", file: "tripod-fish" },
      { name: "Ghost shark", latin: "Chimaeriformes", note: "A cartilaginous fish with huge eyes, related to sharks but a separate lineage.", file: "ghost-shark" },
      { name: "Swimming sea cucumber", latin: "Enypniastes eximia", note: "A pink, see-through sea cucumber that swims by flapping its fan of webbing.", file: "sea-cucumber-swimming" },
      { name: "Bony-eared assfish", latin: "Acanthonus armatus", note: "A big-headed, soft-bodied fish with some of the largest ear bones for its size.", file: "bony-eared-assfish" },
      { name: "Footballfish", latin: "Himantolophus", note: "A warty anglerfish whose lure is lit by glowing bacteria.", file: "footballfish" },
      { name: "Giant isopod", latin: "Bathynomus giganteus", note: "A relative of the woodlouse that can go years between meals.", file: "giant-isopod" },
      { name: "Fanfin anglerfish", latin: "Caulophryne", note: "Long feathery fin rays sense the tiniest movement in the dark.", file: "fanfin-anglerfish" },
    ],
  },
  {
    id: "hadal",
    name: "Hadal zone",
    technical: "Hadopelagic",
    from: 6000,
    to: 11000,
    title: "The bottom of the world",
    kicker: "Even here, something is alive.",
    body: "These depths are mostly ocean trenches. The deepest point, Challenger Deep, lies near 10,935 metres, where the pressure tops 1,000 atmospheres. Even here there is life: snailfish have been filmed beyond 8,000 metres, among the deepest fish ever recorded.",
    light: "None",
    pressure: "601 to 1,100 atm",
    temperature: "1 to 4 °C",
    fact: "That is more than 1,000 times the pressure at the surface, and animals still live in it.",
    species: [
      { name: "Hadal snailfish", latin: "Pseudoliparis swirei", note: "The deepest fish ever recorded, soft-bodied and pale.", file: "snailfish" },
      { name: "Giant amphipod", latin: "Hirondellea gigas", note: "Small shrimp-like scavengers that crowd the trench floor.", file: "amphipod" },
      { name: "Abyssal cusk-eel", latin: "Abyssobrotula galatheae", note: "Reported near 8,400 metres, among the deepest fish ever found.", file: "cusk-eel" },
      { name: "Hadal sea cucumber", latin: "Elpidia", note: "Soft, translucent sea cucumbers that dominate the trench floor.", file: "hadal-sea-cucumber" },
      { name: "Kermadec snailfish", latin: "Notoliparis kermadecensis", note: "A ghostly trench snailfish that feeds on small crustaceans.", file: "kermadec-snailfish" },
      { name: "Trench amphipod", latin: "Eurythenes", note: "A big, pale crustacean that scavenges food falling into the trench.", file: "eurythenes-amphipod" },
      { name: "Abyssal grenadier", latin: "Coryphaenoides yaquinae", note: "A large-eyed, rat-tailed fish recorded down to 7,000 metres on the trench floor.", file: "abyssal-grenadier" },
      { name: "Hadal prawn", latin: "Benthesicymus crenatus", note: "A vivid crimson shrimp that scavenges along trench floors between 6,000 and 8,000 metres.", file: "hadal-prawn" },
      { name: "Hadal eelpout", latin: "Pachycara", note: "A pale, smooth-bodied fish that glides slowly along deep ocean trenches.", file: "hadal-eelpout" },
      { name: "Faceless cusk-eel", latin: "Typhlonus nasus", note: "An eyeless fish with a rounded, bulbous snout, living in total darkness near the seafloor.", file: "faceless-cusk-eel" },
      { name: "Hadal scale worm", latin: "Macellicephala hadalis", note: "An iridescent pale-violet bristle worm found in trench mud between 8,000 and 10,000 metres.", file: "hadal-scale-worm" },
      { name: "Hadal jellyfish", latin: "Crossota", note: "A deep crimson and violet jellyfish drifting silently through pitch-black trench waters.", file: "hadal-jellyfish" },
      { name: "Hadal sea anemone", latin: "Galatheanthemum hadale", note: "A slender tube-dwelling anemone anchored to trench floors down to 10,000 metres.", file: "hadal-anemone" },
      { name: "Hadal sea lily", latin: "Bathycrinus", note: "An ancient stalked crinoid whose feathery arms filter food from trench currents.", file: "hadal-sea-lily" },
      { name: "Hadal brittle star", latin: "Perlophiura profundissima", note: "A delicate five-armed brittle star creeping across trench sediments below 8,000 metres.", file: "hadal-brittle-star" },
      { name: "Hadal isopod", latin: "Storthyngura", note: "A pale, armoured crustacean with long spidery legs built to walk over soft trench ooze.", file: "hadal-isopod" },
      { name: "Hadal glass sponge", latin: "Caulophacus", note: "A translucent, tulip-shaped sponge woven from natural silica glass on a slender stalk.", file: "hadal-glass-sponge" },
      { name: "Predatory tunicate", latin: "Megalodicopia hians", note: "A ghostly, hooded sea squirt that traps drifting crustaceans in its wide translucent mouth.", file: "predatory-tunicate" },
    ],
  },
];

/** Characters from myth and story. They drift through the dive but are not real animals. */
export const LEGENDS: Species[] = [
  { name: "The merfolk", latin: "Legend of the sea", note: "Half human, half fish, said to live in palaces beneath the waves. Sailors' tales across the world tell of them.", file: "legend-merfolk" },
  { name: "The mermaid", latin: "Legend of the deep", note: "A pale swimmer with a glowing tail, spotted by sailors in the dark water since ancient times.", file: "legend-mermaid" },
  { name: "The siren", latin: "Legend of Greece", note: "In Greek myth, a winged woman whose song lured ships onto the rocks. She is not a mermaid.", file: "legend-siren" },
  { name: "The sea dragon", latin: "Legend of the East", note: "In East Asian tales, a dragon who rules the seas and guards a glowing pearl. Not to be confused with the real leafy sea dragon.", file: "legend-sea-dragon" },
];

export const ZONE_COUNT = ZONES.length;
export const SPECIES_COUNT = ZONES.reduce((n, z) => n + z.species.length, 0);
