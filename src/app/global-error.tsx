"use client";

import { useEffect } from "react";
import { reportError } from "@/lib/report";

// The last safety net: it shows only when the layout itself fails, so it cannot rely on the site's fonts,
// language or styles. English only, and it brings its own styles.
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    reportError(error, { where: "global", digest: error.digest });
  }, [error]);

  const button = { borderRadius: 999, padding: "12px 24px", fontSize: 14, fontWeight: 600, cursor: "pointer", border: "1px solid #5fe3d2" } as const;

  return (
    <html lang="en">
      <body style={{ margin: 0, minHeight: "100svh", display: "grid", placeItems: "center", background: "#03080d", color: "#e8f3f5", fontFamily: "system-ui, sans-serif", padding: 16 }}>
        <div role="alert" style={{ maxWidth: 480, textAlign: "center" }}>
          <h1 style={{ fontSize: 36, fontWeight: 500, margin: 0 }}>The water got rough</h1>
          <p style={{ lineHeight: 1.6, opacity: 0.85 }}>Something went wrong, and it was not you. Try again, or head back to the surface.</p>
          <div style={{ display: "flex", gap: 12, justifyContent: "center", marginTop: 24 }}>
            <button type="button" onClick={reset} style={{ ...button, background: "#5fe3d2", color: "#03212a" }}>
              Try again
            </button>
            <a href="/" style={{ ...button, background: "transparent", color: "#e8f3f5", textDecoration: "none", border: "1px solid rgba(255,255,255,.4)" }}>
              Back to the surface
            </a>
          </div>
        </div>
      </body>
    </html>
  );
}
