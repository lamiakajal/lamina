// A very small Sentry sender with no SDK, so it adds nothing to the page's weight.
// It posts one "event" to Sentry's envelope address, using the DSN from NEXT_PUBLIC_SENTRY_DSN.
// Without a DSN nothing is sent. The DSN is a public key by design (it can only add events), so it may live in the browser.
import type { ErrorInfo, ErrorReporter } from "./report";

export type Dsn = { key: string; host: string; project: string; protocol: string };

/** Splits `https://KEY@oNNN.ingest.sentry.io/PROJECT` into its parts, or null if it is not one. */
export function parseDsn(raw: string | undefined): Dsn | null {
  if (!raw) return null;
  try {
    const u = new URL(raw);
    const project = u.pathname.replace(/^\/+/, "");
    if (!u.username || !project || !/^\d+$/.test(project) || !/^https?:$/.test(u.protocol)) return null;
    return { key: u.username, host: u.host, project, protocol: u.protocol };
  } catch {
    return null;
  }
}

export const envelopeUrl = (d: Dsn) => `${d.protocol}//${d.host}/api/${d.project}/envelope/?sentry_key=${d.key}&sentry_version=7`;

/** One error as the text of an envelope (three JSON lines: header, item header, event). */
export function buildEnvelope(d: Dsn, error: Error, info: ErrorInfo, extra: { url?: string; env?: string; release?: string; time?: number } = {}): string {
  const id = Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join("");
  const sentAt = new Date(extra.time ?? Date.now()).toISOString();
  const event = {
    event_id: id,
    timestamp: (extra.time ?? Date.now()) / 1000,
    platform: "javascript",
    level: "error",
    environment: extra.env ?? "production",
    release: extra.release,
    tags: { where: info.where },
    request: extra.url ? { url: extra.url } : undefined,
    exception: { values: [{ type: error.name || "Error", value: error.message.slice(0, 500) }] },
    extra: { stack: (error.stack ?? "").slice(0, 4000), digest: info.digest },
  };
  const dsnText = `${d.protocol}//${d.key}@${d.host}/${d.project}`;
  return [JSON.stringify({ event_id: id, sent_at: sentAt, dsn: dsnText }), JSON.stringify({ type: "event" }), JSON.stringify(event)].join("\n");
}

/** A reporter for src/lib/report.ts. At most 10 events per page view, and the same message is only sent once. */
export function sentryReporter(d: Dsn, send: (url: string, body: string) => void): ErrorReporter {
  const sent = new Set<string>();
  return (error, info) => {
    const key = `${info.where}:${error.message}`;
    if (sent.has(key) || sent.size >= 10) return;
    sent.add(key);
    const url = typeof location !== "undefined" ? location.href.split("#")[0] : undefined;
    send(envelopeUrl(d), buildEnvelope(d, error, info, { url, env: process.env.NODE_ENV === "production" ? "production" : "development" }));
  };
}

/** Sends with the browser's fetch; keepalive lets it finish even if the page is closing. Failures are ignored. */
export const browserSend = (url: string, body: string) => {
  try {
    void fetch(url, { method: "POST", body, keepalive: true, headers: { "Content-Type": "text/plain;charset=UTF-8" } }).catch(() => {});
  } catch {
    // reporting must never break the page
  }
};
