import { ImageResponse } from "next/og";
import { PAGE_BY_SLUG } from "./speciesPages";
import { SITE } from "./site";
import { ZONES } from "./zones";

/** The share card for one animal page (also used for the Twitter card). */
// the water of each layer, top to bottom (same order as the page tint)
const WATER = [
  ["#1796b3", "#06263a"],
  ["#0b5f7a", "#031018"],
  ["#0a3556", "#02080f"],
  ["#061a2c", "#020509"],
  ["#050d17", "#010304"],
];
const fmt = new Intl.NumberFormat("en-US");

// The card is drawn in English and Latin on purpose: the image font has no Bengali, Arabic or Chinese letters.
export function renderSpeciesCard(slug: string) {
  const page = PAGE_BY_SLUG.get(slug);
  const zone = page ? ZONES[page.zoneIndex] : null;
  const [top, bottom] = WATER[page?.zoneIndex ?? 0] ?? WATER[0];
  const name = page?.species.name ?? SITE.name;
  const long = name.length > 22;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          color: "white",
          background: `linear-gradient(180deg, ${top} 0%, ${bottom} 100%)`,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 28, letterSpacing: 6, textTransform: "uppercase", opacity: 0.85 }}>
          <span>{SITE.name} field guide</span>
          {zone && <span>{`${fmt.format(zone.from)} to ${fmt.format(zone.to)} m`}</span>}
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          {zone && <div style={{ display: "flex", fontSize: 32, color: "#6fe3d4", marginBottom: 14 }}>{zone.name}</div>}
          <div style={{ display: "flex", fontSize: long ? 96 : 128, fontWeight: 700, lineHeight: 1.02 }}>{name}</div>
          {page && <div style={{ display: "flex", fontSize: 44, fontStyle: "italic", opacity: 0.8, marginTop: 18 }}>{page.species.latin}</div>}
        </div>
        <div style={{ display: "flex", fontSize: 26, opacity: 0.75 }}>{`A concept by ${SITE.author.name}`}</div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
