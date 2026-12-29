"use client";

import { useEffect } from "react";
import { addErrorReporter, reportError } from "@/lib/report";
import { browserSend, parseDsn, sentryReporter } from "@/lib/sentry";

/** Listens for errors nobody caught (a failed script, a rejected promise) and passes them to the reporter. Draws nothing. */
export default function ErrorReporting() {
  useEffect(() => {
    const onError = (e: ErrorEvent) => reportError(e.error ?? e.message, { where: "window" });
    const onRejection = (e: PromiseRejectionEvent) => reportError(e.reason, { where: "promise" });
    // with a Sentry DSN set (NEXT_PUBLIC_SENTRY_DSN) every reported error is also sent there
    const dsn = parseDsn(process.env.NEXT_PUBLIC_SENTRY_DSN);
    const removeReporter = dsn ? addErrorReporter(sentryReporter(dsn, browserSend)) : () => {};
    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onRejection);
    return () => {
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onRejection);
      removeReporter();
    };
  }, []);
  return null;
}
