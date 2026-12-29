import { redirect } from "next/navigation";
import { auth, isAdmin, signOut } from "@/auth";
import SignupStats from "@/components/admin/SignupStats";
import { connectDB } from "@/lib/mongodb";
import { signupStats } from "@/lib/signupStats";
import { Signup } from "@/models/Signup";

export const dynamic = "force-dynamic";

const LIMIT = 1000;
const fmt = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Dhaka" });

export default async function Admin({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const session = await auth();
  if (!isAdmin(session?.user?.email)) redirect("/admin/login");

  const q = ((await searchParams).q ?? "").trim().slice(0, 80);
  let rows: { name: string; email: string; role: string; message?: string; createdAt: Date }[] = [];
  let connected = true;
  let total = 0;

  try {
    const conn = await connectDB();
    if (!conn) connected = false;
    else {
      total = await Signup.countDocuments();
      const all = await Signup.find().sort({ createdAt: -1 }).limit(LIMIT).lean();
      rows = all.map((r) => ({ name: r.name, email: r.email, role: r.role, message: r.message, createdAt: r.createdAt }));
    }
  } catch {
    connected = false;
  }

  const stats = signupStats(rows);
  const needle = q.toLowerCase();
  const shown = needle
    ? rows.filter((r) => [r.name, r.email, r.role, r.message ?? ""].some((v) => v.toLowerCase().includes(needle)))
    : rows;

  async function leave() {
    "use server";
    await signOut({ redirectTo: "/admin/login" });
  }

  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-aqua">Lamina</p>
          <h1 className="mt-1 font-display text-4xl">Sign-ups</h1>
          <p className="mt-1 text-sm text-pearl/80">
            {connected ? `${total} in total${needle ? `, ${shown.length} match` : ""}` : "No database connected"}
          </p>
        </div>
        <form action={leave}>
          <button type="submit" className="rounded-full border border-white/50 px-5 py-2 font-mono text-xs uppercase tracking-[0.16em] hover:border-aqua">
            Sign out
          </button>
        </form>
      </header>

      {!connected ? (
        <p className="mt-10 text-pearl/80">
          Set <code>MONGODB_URI</code> on Vercel and redeploy. Until then the form runs in demo mode and stores nothing.
        </p>
      ) : (
        <>
          {rows.length > 0 && <SignupStats stats={stats} total={total} />}
          <form method="get" className="mt-8 flex gap-2" role="search">
            <label className="sr-only" htmlFor="q">
              Search sign-ups
            </label>
            <input
              id="q"
              name="q"
              defaultValue={q}
              placeholder="Search name, email, role or message"
              className="min-w-0 flex-1 rounded-full border border-white/30 bg-black/30 px-5 py-2.5 text-sm outline-none placeholder:text-pearl/50 focus:border-aqua"
            />
            <button type="submit" className="rounded-full border border-white/50 px-5 py-2 font-mono text-xs uppercase tracking-[0.16em] hover:border-aqua">
              Search
            </button>
          </form>

          {shown.length === 0 ? (
            <p className="mt-10 text-pearl/80">{needle ? "Nothing matches that search." : "No sign-ups yet."}</p>
          ) : (
            <div className="mt-6 overflow-x-auto rounded-2xl border border-white/15">
              <table className="w-full min-w-[40rem] text-start text-sm">
                <thead className="bg-white/5 font-mono text-[0.68rem] uppercase tracking-[0.14em] text-pearl/80">
                  <tr>
                    <th className="px-4 py-3 text-start">When</th>
                    <th className="px-4 py-3 text-start">Name</th>
                    <th className="px-4 py-3 text-start">Email</th>
                    <th className="px-4 py-3 text-start">Role</th>
                    <th className="px-4 py-3 text-start">Message</th>
                  </tr>
                </thead>
                <tbody>
                  {shown.map((r) => (
                    <tr key={r.email} className="border-t border-white/10 align-top">
                      <td className="whitespace-nowrap px-4 py-3 text-pearl/80">{fmt.format(new Date(r.createdAt))}</td>
                      <td className="px-4 py-3">{r.name}</td>
                      <td className="px-4 py-3">
                        <a className="text-aqua underline-offset-2 hover:underline" href={`mailto:${r.email}`}>
                          {r.email}
                        </a>
                      </td>
                      <td className="px-4 py-3">{r.role}</td>
                      <td className="max-w-xs px-4 py-3 text-pearl/90">{r.message}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {total > LIMIT && <p className="mt-4 text-xs text-pearl/70">Showing the newest {LIMIT} of {total}.</p>}
        </>
      )}
    </main>
  );
}
