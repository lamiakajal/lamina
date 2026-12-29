# Errors

When something breaks, the visitor should still have a working page.

- `src/components/Safe.tsx` wraps the decorations on the home page (3D scene, videos, submarine, diver, guided dive, creature card). If one of them throws, it disappears and the rest keeps working.
- `src/app/[lang]/error.tsx` is the page shown when a route breaks. It is in the visitor's language and has a retry button and a way back to the surface.
- `src/app/global-error.tsx` is the last safety net, for when the layout itself fails. It is English only and has its own styles.
- `src/components/ErrorReporting.tsx` catches errors nobody handled (`error` and `unhandledrejection`).

Everything is sent through `reportError` in `src/lib/report.ts`. By default that only writes to the browser console.

## Sending errors somewhere

Add a reporter once, for example in a small client component:

```ts
import { addErrorReporter } from "@/lib/report";
addErrorReporter((error, info) => navigator.sendBeacon("/api/log", JSON.stringify({ message: error.message, where: info.where })));
```

Or use Sentry: load its browser script so that a global `Sentry` exists. `reportError` then calls `Sentry.captureException` by itself. If you do that, add the Sentry host to `script-src` and `connect-src` in the Content-Security-Policy in `next.config`.

## Sentry without the SDK

The site can send errors to Sentry with a very small built-in sender (`src/lib/sentry.ts`), so nothing is added to the page's weight.

1. In Sentry, create a project (platform: Browser JavaScript) and copy its DSN. It looks like `https://KEY@oNNN.ingest.sentry.io/PROJECT`.
2. In Vercel, **Settings, Environment Variables**, add `NEXT_PUBLIC_SENTRY_DSN` with that DSN, and redeploy. The DSN is a public key made for browsers; it can only add events, not read them.
3. The Content-Security-Policy already allows that one host once the variable is set.

Browser errors and server errors (`src/instrumentation.ts`) are sent. At most 10 per page view, and the same message once. The sender does not upload source maps, so stack traces show the built file; if you want readable stacks later, add the official `@sentry/nextjs` package.
