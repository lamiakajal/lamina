// Next.js calls onRequestError for every error that happens on the server (a page or an API route).
// With a Sentry DSN (NEXT_PUBLIC_SENTRY_DSN) it is sent there; without one this does nothing.
import { buildEnvelope, envelopeUrl, parseDsn } from "./lib/sentry";

export async function onRequestError(
  err: unknown,
  request: { path: string; method: string },
  context: { routerKind: string; routePath: string; routeType: string },
) {
  const dsn = parseDsn(process.env.NEXT_PUBLIC_SENTRY_DSN);
  if (!dsn) return;
  const error = err instanceof Error ? err : new Error(String(err));
  const digest = (err as { digest?: string } | null)?.digest;
  try {
    await fetch(envelopeUrl(dsn), {
      method: "POST",
      body: buildEnvelope(dsn, error, { where: `server:${context.routeType}:${context.routePath}`, digest }, { url: request.path, env: process.env.NODE_ENV }),
      headers: { "Content-Type": "text/plain;charset=UTF-8" },
      signal: AbortSignal.timeout(3000),
    });
  } catch {
    // reporting must never make a failing request worse
  }
}
