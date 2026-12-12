import type { NextConfig } from "next";

const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // three ships modern ESM, let Next compile it with the rest of the app
  transpilePackages: ["three"],
  // English lives at "/", so the page itself is the "en" route behind the scenes; "/en" sends people to "/"
  async rewrites() {
    return [{ source: "/", destination: "/en" }];
  },
  // the service worker must always be fetched fresh, or updates would never reach people
  async headers() {
    return [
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
    return [{ source: "/en", destination: "/", permanent: true }];
  },
};

export default config;
