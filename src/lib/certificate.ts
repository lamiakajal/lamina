// The Dive Log certificate: what goes on it is worked out here (plain rules, tested), and drawn on a canvas in the browser.
import { BADGES, REAL_COUNT, type BadgeId } from "./badges";

const DEPTH_ORDER: BadgeId[] = ["twilight", "midnight", "abyss", "hadal", "bottom"];

export type CertificateFacts = {
  badges: number;
  badgeTotal: number;
  animals: number;
  animalTotal: number;
  /** The deepest depth badge that has been earned, if any */
  deepest: BadgeId | null;
};

/** What the visitor has achieved so far, from the unlocked badges and the animals met. */
export function certificateFacts(got: Readonly<Record<string, number>>, animalsMet: number): CertificateFacts {
  const deepest = [...DEPTH_ORDER].reverse().find((id) => !!got[id]) ?? null;
  return {
    badges: BADGES.filter((b) => !!got[b.id]).length,
    badgeTotal: BADGES.length,
    animals: Math.min(animalsMet, REAL_COUNT),
    animalTotal: REAL_COUNT,
    deepest,
  };
}

/** A name safe to print: no control characters, one line, at most 40 characters. */
export function cleanName(raw: string): string {
  return raw.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, 40);
}

export type CertificateText = {
  title: string;
  awarded: string;
  name: string;
  deepestLabel: string;
  deepest: string;
  animalsLabel: string;
  animals: string;
  badgesLabel: string;
  badges: string;
  date: string;
  site: string;
  dir: "ltr" | "rtl";
};

export const CERT_W = 1600;
export const CERT_H = 1100;

/** Draws the certificate. Text is centred, so right-to-left languages sit correctly too. */
export function drawCertificate(canvas: HTMLCanvasElement, x: CertificateText): boolean {
  const c = canvas.getContext("2d");
  if (!c) return false;
  canvas.width = CERT_W;
  canvas.height = CERT_H;
  c.direction = x.dir;
  c.textAlign = "center";
  c.textBaseline = "alphabetic";

  const sea = c.createLinearGradient(0, 0, 0, CERT_H);
  sea.addColorStop(0, "#0b6f8a");
  sea.addColorStop(0.45, "#06303f");
  sea.addColorStop(1, "#03080d");
  c.fillStyle = sea;
  c.fillRect(0, 0, CERT_W, CERT_H);

  // soft light from above
  const light = c.createRadialGradient(CERT_W / 2, -80, 40, CERT_W / 2, -80, 900);
  light.addColorStop(0, "rgba(111,227,212,0.38)");
  light.addColorStop(1, "rgba(111,227,212,0)");
  c.fillStyle = light;
  c.fillRect(0, 0, CERT_W, CERT_H);

  // a double brass frame
  c.strokeStyle = "#e8c27a";
  c.lineWidth = 3;
  c.strokeRect(48, 48, CERT_W - 96, CERT_H - 96);
  c.lineWidth = 1;
  c.strokeRect(66, 66, CERT_W - 132, CERT_H - 132);

  // the medal
  const mx = CERT_W / 2;
  c.beginPath();
  c.arc(mx, 190, 62, 0, Math.PI * 2);
  c.fillStyle = "#0f3a4d";
  c.fill();
  c.strokeStyle = "#6fe3d4";
  c.lineWidth = 4;
  c.stroke();
  c.strokeStyle = "#ffffff";
  c.lineCap = "round";
  c.lineWidth = 5;
  for (const [dy, a] of [[-14, 0.95], [6, 0.6], [24, 0.35]] as const) {
    c.globalAlpha = a;
    c.beginPath();
    c.moveTo(mx - 34, 190 + dy);
    c.quadraticCurveTo(mx - 17, 190 + dy - 14, mx, 190 + dy);
    c.quadraticCurveTo(mx + 17, 190 + dy + 14, mx + 34, 190 + dy);
    c.stroke();
  }
  c.globalAlpha = 1;

  const serif = '"Instrument Serif", Georgia, "Times New Roman", serif';
  const sans = 'system-ui, -apple-system, "Segoe UI", sans-serif';

  c.fillStyle = "#6fe3d4";
  c.font = `500 26px ${sans}`;
  c.fillText("LAMINA", mx, 315);

  c.fillStyle = "#ffffff";
  c.font = `italic 400 84px ${serif}`;
  c.fillText(x.title, mx, 410, CERT_W - 220);

  c.fillStyle = "rgba(255,255,255,0.75)";
  c.font = `400 28px ${sans}`;
  c.fillText(x.awarded, mx, 490, CERT_W - 220);

  c.fillStyle = "#e8c27a";
  c.font = `400 96px ${serif}`;
  c.fillText(x.name, mx, 600, CERT_W - 220);
  c.fillRect(mx - 280, 630, 560, 2);

  // three facts side by side
  const cols = [
    { label: x.deepestLabel, value: x.deepest },
    { label: x.animalsLabel, value: x.animals },
    { label: x.badgesLabel, value: x.badges },
  ];
  cols.forEach((col, i) => {
    const cx = CERT_W / 2 + (i - 1) * 440;
    c.fillStyle = "rgba(255,255,255,0.6)";
    c.font = `500 22px ${sans}`;
    c.fillText(col.label, cx, 740, 400);
    c.fillStyle = "#ffffff";
    c.font = `400 52px ${serif}`;
    c.fillText(col.value, cx, 810, 400);
  });

  c.fillStyle = "rgba(255,255,255,0.7)";
  c.font = `400 24px ${sans}`;
  c.fillText(x.date, mx, 950);
  c.fillStyle = "#6fe3d4";
  c.font = `500 24px ${sans}`;
  c.fillText(x.site, mx, 995);
  return true;
}
