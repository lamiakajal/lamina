import type { NextConfig } from "next";

// A Content-Security-Policy in "report only" mode: the browser lists in its console anything the policy
// would block, but blocks nothing, so it cannot break the site. See docs/CSP.md for how to turn it on for real.
// Next.js needs inline scripts and styles, so those stay allowed; everything else is limited to this site.
// where error reports may be sent, when a Sentry DSN is set (see docs/ERRORS.md)
const sentryHost = (() => {
  try {
    return process.env.NEXT_PUBLIC_SENTRY_DSN ? new URL(process.env.NEXT_PUBLIC_SENTRY_DSN).host : "";
  } catch {
    return "";
  }
})();

const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === "production" ? "" : " 'unsafe-eval'"}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "media-src 'self' blob:",
  "font-src 'self' data:",
  `connect-src 'self'${sentryHost ? ` https://${sentryHost}` : ""}`,
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self' https://accounts.google.com",
].join("; ");

const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // lets browsers and Sentry show readable code in stack traces (the code is public anyway)
  productionBrowserSourceMaps: true,
  // three ships modern ESM, let Next compile it with the rest of the app
  transpilePackages: ["three"],
  // English lives at "/", so the page itself is the "en" route behind the scenes; "/en" sends people to "/"
  async rewrites() {
    return [
      { source: "/", destination: "/en" },
      { source: "/species/:slug", destination: "/en/species/:slug" },
    ];
  },
  // the service worker must always be fetched fresh, or updates would never reach people
  async headers() {
    return [
      {
        // the site may be shown inside the author's own website (an iframe), and nowhere else
        source: "/((?!admin).*)",
        headers: [{ key: "Content-Security-Policy", value: "frame-ancestors 'self' https://lamiakajal.com https://www.lamiakajal.com" }],
      },
      {
        // the private pages are never shown inside another page
        source: "/admin/:path*",
        headers: [
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
          { key: "X-Frame-Options", value: "DENY" },
        ],
      },
      {
        // safe defaults on every page; none of them can break the site
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // the whole policy is only reported, unless CSP_ENFORCE=1 is set on Vercel (see docs/CSP.md);
          // then it is enforced, and when it is not, object-src and base-uri (safe on every page) are enforced alone
          ...(process.env.CSP_ENFORCE === "1"
            ? [{ key: "Content-Security-Policy", value: csp }]
            : [
                { key: "Content-Security-Policy-Report-Only", value: csp },
                { key: "Content-Security-Policy", value: "object-src 'none'; base-uri 'self'" },
              ]),
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), interest-cohort=()" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
        ],
      },
      {
        source: "/sw.js",
        headers: [
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
        ],
      },
    ];
  },
  async redirects() {
    return [
      { source: "/en", destination: "/", permanent: true },
      { source: "/en/species/:slug", destination: "/species/:slug", permanent: true },
    ];
  },
};

export default config;
