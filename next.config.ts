import type { NextConfig } from "next";

const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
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
