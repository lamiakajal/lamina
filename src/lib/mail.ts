// Welcome email for new sign-ups. Plain fetch to Resend's HTTP API, so no extra package.
// Without RESEND_API_KEY nothing is sent and the sign-up still works.
import { tt } from "./i18n/dicts";
import { LANGS, type LangCode, isLang } from "./i18n/lang";

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Unknown or missing language falls back to English. */
export const langOrDefault = (v: unknown): LangCode => (typeof v === "string" && isLang(v) ? v : "en");

export function welcomeEmail(lang: LangCode, name: string) {
  const dir = LANGS.find((l) => l.code === lang)?.dir ?? "ltr";
  const hello = `${tt(lang, "mail.hello")}, ${name}`;
  const body = tt(lang, "mail.body");
  const sign = tt(lang, "mail.sign");
  const html =
    `<div dir="${dir}" style="font-family:Georgia,serif;background:#04121f;color:#d8ecf5;padding:32px;line-height:1.6">` +
    `<h1 style="font-weight:400;margin:0 0 16px">${esc(hello)}</h1>` +
    `<p style="margin:0 0 16px">${esc(body)}</p>` +
    `<p style="margin:0;opacity:.7">${esc(sign)}</p></div>`;
  return { subject: tt(lang, "mail.subject"), html, text: `${hello}\n\n${body}\n\n${sign}` };
}

/** Returns true when the provider accepted the message. Never throws. */
export async function sendWelcome(to: string, name: string, lang: LangCode): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.MAIL_FROM;
  if (!key || !from) return false;
  try {
    const mail = welcomeEmail(lang, name);
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [to], ...mail }),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) console.error("[mail] provider said", res.status);
    return res.ok;
  } catch (err) {
    console.error("[mail] could not send", err instanceof Error ? err.message : err);
    return false;
  }
}
