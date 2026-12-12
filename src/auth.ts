import { createHash, timingSafeEqual } from "node:crypto";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";

// Only the people listed in ADMIN_EMAILS can open the sign-up list, however they sign in.
const admins = () =>
  (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

export const isAdmin = (email?: string | null) => !!email && admins().includes(email.toLowerCase());

// compare two strings without leaking, through timing, how much of them matched
const same = (a: string, b: string) =>
  timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());

// a small limiter on password tries: 6 every 10 minutes per address
const tries = new Map<string, { n: number; start: number }>();
function tooMany(key: string) {
  const now = Date.now();
  const t = tries.get(key);
  if (!t || now - t.start > 10 * 60 * 1000) {
    tries.set(key, { n: 1, start: now });
    return false;
  }
  t.n += 1;
  return t.n > 6;
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  trustHost: true,
  session: { strategy: "jwt", maxAge: 60 * 60 * 8 },
  pages: { signIn: "/admin/login", error: "/admin/login" },
  providers: [
    // the Google button needs AUTH_GOOGLE_ID and AUTH_GOOGLE_SECRET; without them it stays hidden and unused
    Google({ allowDangerousEmailAccountLinking: false }),
    Credentials({
      credentials: { email: {}, password: {} },
      async authorize(credentials, request) {
        const email = String(credentials?.email ?? "").trim().toLowerCase();
        const password = String(credentials?.password ?? "");
        const secret = process.env.ADMIN_PASSWORD;
        const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
        if (!secret || tooMany(ip) || !isAdmin(email)) return null;
        return same(password, secret) ? { id: email, email, name: "Admin" } : null;
      },
    }),
  ],
  callbacks: {
    // a Google account must be verified and on the list
    async signIn({ user, account, profile }) {
      if (account?.provider === "google") return profile?.email_verified === true && isAdmin(user.email);
      return isAdmin(user.email);
    },
  },
});
