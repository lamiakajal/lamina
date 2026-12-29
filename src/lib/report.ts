// One place every error goes through, so there is one thing to hook a service onto later.
// By default it only writes to the browser console. Reporters (Sentry, a log endpoint) are added with addErrorReporter.

export type ErrorInfo = { where: string; digest?: string };
export type ErrorReporter = (error: Error, info: ErrorInfo) => void;

const reporters = new Set<ErrorReporter>();
// an error that bubbles through several boundaries is still told only once
const told = new WeakSet<object>();

/** Anything can be thrown in JavaScript (a string, an event, nothing). This always gives back a real Error. */
export function toError(value: unknown): Error {
  if (value instanceof Error) return value;
  if (typeof value === "string") return new Error(value || "Unknown error");
  try {
    const text = JSON.stringify(value);
    return new Error(text && text !== "{}" ? text : "Unknown error");
  } catch {
    return new Error("Unknown error");
  }
}

/** Adds a reporter. Returns a function that takes it away again. */
export function addErrorReporter(fn: ErrorReporter): () => void {
  reporters.add(fn);
  return () => {
    reporters.delete(fn);
  };
}

export function reportError(value: unknown, info: ErrorInfo): void {
  const error = toError(value);
  if (told.has(error)) return;
  told.add(error);

  console.error(`[lamina] ${info.where}:`, error);

  for (const fn of reporters) {
    try {
      fn(error, info);
    } catch {
      // a broken reporter must never cause another error
    }
  }

  // if a Sentry script is on the page, use it as well
  try {
    const sentry = (globalThis as { Sentry?: { captureException?: (e: Error, ctx?: unknown) => void } }).Sentry;
    sentry?.captureException?.(error, { tags: { where: info.where } });
  } catch {
    // same: reporting is best effort
  }
}
