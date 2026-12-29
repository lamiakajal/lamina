import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { limited, TOP, validateEntry } from "@/lib/leaderboard";
import { Score } from "@/models/Score";

export const runtime = "nodejs";

// 8 saves per IP every hour. It resets when the server instance restarts, which is fine for a small board.
const hits = new Map<string, { n: number; start: number }>();
const HOUR = 60 * 60 * 1000;
// the board never grows past this many rows, so a script cannot fill the database
const CAP = 5000;

/** The top scores. Without a database the board is simply empty. */
export async function GET() {
  try {
    const conn = await connectDB();
    if (!conn) return NextResponse.json({ ok: true, enabled: false, rows: [] });
    const rows = await Score.find({}, { _id: 0, name: 1, animals: 1, depth: 1, quiz: 1 })
      .sort({ animals: -1, depth: -1, quiz: -1, updatedAt: 1 })
      .limit(TOP)
      .lean();
    return NextResponse.json({ ok: true, enabled: true, rows }, { headers: { "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60" } });
  } catch (err) {
    console.error("[board] could not read scores", err instanceof Error ? err.message : err);
    return NextResponse.json({ ok: false, rows: [] }, { status: 500 });
  }
}

/** Saves or raises one visitor's score. Scores only ever go up, so an old tab cannot lower them. */
export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (limited(hits, ip, Date.now(), 8, HOUR)) return NextResponse.json({ ok: false, error: "limit" }, { status: 429 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }
  const checked = validateEntry(body);
  if (!checked.ok) return NextResponse.json(checked, { status: 400 });

  try {
    const conn = await connectDB();
    if (!conn) return NextResponse.json({ ok: true, stored: false });
    const { id, name, animals, depth, quiz } = checked.entry;
    if (!(await Score.exists({ id })) && (await Score.estimatedDocumentCount()) >= CAP) {
      return NextResponse.json({ ok: false, error: "full" }, { status: 503 });
    }
    await Score.updateOne({ id }, { $set: { name, updatedAt: new Date() }, $max: { animals, depth, quiz } }, { upsert: true });
    return NextResponse.json({ ok: true, stored: true });
  } catch (err) {
    // two saves from the same browser at once can race on the unique id; the later one is not needed
    if (err && typeof err === "object" && "code" in err && (err as { code?: number }).code === 11000) return NextResponse.json({ ok: true, stored: true });
    console.error("[board] could not save score", err instanceof Error ? err.message : err);
    return NextResponse.json({ ok: false, error: "Something went wrong." }, { status: 500 });
  }
}
