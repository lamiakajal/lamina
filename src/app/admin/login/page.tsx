import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { auth, isAdmin, signIn } from "@/auth";

export const dynamic = "force-dynamic";

const field =
  "w-full rounded-xl border border-white/30 bg-black/30 px-4 py-3 text-pearl outline-none placeholder:text-pearl/50 focus:border-aqua";
const button =
  "w-full rounded-full border border-white/60 px-6 py-3 font-mono text-xs uppercase tracking-[0.18em] text-pearl transition hover:border-aqua hover:bg-white/10";

export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const session = await auth();
  if (isAdmin(session?.user?.email)) redirect("/admin");
  const { error } = await searchParams;

  async function withGoogle() {
    "use server";
    await signIn("google", { redirectTo: "/admin" });
  }

  async function withPassword(form: FormData) {
    "use server";
    try {
      await signIn("credentials", {
        email: String(form.get("email") ?? ""),
        password: String(form.get("password") ?? ""),
        redirectTo: "/admin",
      });
    } catch (err) {
      // a successful sign-in redirects by throwing; only real failures come back here
      if (err instanceof AuthError) redirect("/admin/login?error=1");
      throw err;
    }
  }

  return (
    <main className="grid min-h-screen place-items-center px-6 py-16">
      <div className="w-full max-w-sm">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-aqua">Lamina</p>
        <h1 className="mt-2 font-display text-4xl">Admin</h1>

        {error && (
          <p role="alert" className="mt-5 rounded-xl border border-rose-300/50 bg-rose-300/10 px-4 py-3 text-sm text-rose-200">
            That did not work. Check the email and password, or use the Google account that is on the list.
          </p>
        )}

        {process.env.AUTH_GOOGLE_ID && (
          <form action={withGoogle} className="mt-6">
            <button type="submit" className={button}>
              Continue with Google
            </button>
          </form>
        )}

        <form action={withPassword} className="mt-6 space-y-3">
          <label className="block text-sm" htmlFor="email">
            Email
          </label>
          <input id="email" name="email" type="email" required autoComplete="username" className={field} />
          <label className="block text-sm" htmlFor="password">
            Password
          </label>
          <input id="password" name="password" type="password" required autoComplete="current-password" className={field} />
          <button type="submit" className={`${button} !mt-5`}>
            Sign in
          </button>
        </form>
      </div>
    </main>
  );
}
