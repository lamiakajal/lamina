"use client";

import { useState } from "react";
import { useT, type Key } from "@/lib/i18n";
import { ROLES } from "@/lib/validate";

type Status = "idle" | "sending" | "saved" | "demo" | "error";

const field =
  "w-full rounded-none border-0 border-b border-pearl/30 bg-transparent px-0 py-3 text-pearl outline-none placeholder:text-pearl/60 transition-colors duration-300 hover:border-pearl/60 focus:outline-none";

export default function JoinForm() {
  const { t, lang } = useT();
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    setStatus("sending");
    setErrors({});

    try {
      const res = await fetch("/api/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          email: data.get("email"),
          role: data.get("role"),
          message: data.get("message"),
          company: data.get("company"),
          consent: data.get("consent") === "on",
          lang,
        }),
      });
      const json = (await res.json()) as { ok: boolean; stored?: boolean; errors?: Record<string, string> };

      if (!res.ok || !json.ok) {
        setErrors(json.errors ?? { form: t("join.errForm") });
        setStatus("error");
        return;
      }
      form.reset();
      setStatus(json.stored ? "saved" : "demo");
    } catch {
      setErrors({ form: t("join.errNet") });
      setStatus("error");
    }
  }

  if (status === "saved" || status === "demo") {
    return (
      <div role="status" className="border-t border-pearl/25 pt-8">
        <h3 className="font-display text-4xl">{t("join.doneTitle")}</h3>
        <p className="mt-3 text-pearl/92">
          {status === "saved" ? t("join.doneSaved") : t("join.doneDemo")}
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="border-t border-pearl/25 pt-8"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="field-label block text-sm text-pearl/92">
          {t("join.name")}
          <span className="line"><input name="name" type="text" required maxLength={80} autoComplete="name" className={field} aria-invalid={!!errors.name} /></span>
          {errors.name && <span className="mt-1 block text-xs text-rose-300">{t("join.err.name")}</span>}
        </label>
        <label className="field-label block text-sm text-pearl/92">
          {t("join.email")}
          <span className="line"><input name="email" type="email" required maxLength={254} autoComplete="email" className={field} aria-invalid={!!errors.email} /></span>
          {errors.email && <span className="mt-1 block text-xs text-rose-300">{t("join.err.email")}</span>}
        </label>
      </div>

      <label className="field-label mt-5 block text-sm text-pearl/92">
        {t("join.role")}
        <span className="line"><select name="role" required defaultValue="" className={`${field} [&>option]:bg-deep`} aria-invalid={!!errors.role}>
          <option value="" disabled>
            {t("join.choose")}
          </option>
          {ROLES.map((r) => (
            <option key={r} value={r}>
              {t(`join.role.${r}` as Key)}
            </option>
          ))}
        </select></span>
        {errors.role && <span className="mt-1 block text-xs text-rose-300">{t("join.err.role")}</span>}
      </label>

      <label className="field-label mt-5 block text-sm text-pearl/92">
        {t("join.message")} <span className="text-pearl/65">{t("join.optional")}</span>
        <span className="line"><textarea name="message" rows={3} maxLength={1000} className={field} /></span>
        {errors.message && <span className="mt-1 block text-xs text-rose-300">{t("join.err.message")}</span>}
      </label>

      {/* honeypot: hidden from people, bots tend to fill it in */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Company
          <input name="company" type="text" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <label className="mt-5 flex items-start gap-3 text-sm text-pearl/88">
        <input name="consent" type="checkbox" className="mt-1 h-4 w-4 accent-[#6fe3d4]" />
        <span>{t("join.consent")}</span>
      </label>
      {errors.consent && <p className="mt-1 text-xs text-rose-300">{t("join.err.consent")}</p>}

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={status === "sending"}
          className="rounded-full bg-aqua px-8 py-3.5 font-medium text-ink transition duration-300 hover:-translate-y-0.5 hover:bg-pearl hover:shadow-[0_10px_30px_-10px_rgba(111,227,212,0.7)] active:translate-y-0 disabled:opacity-60"
        >
          {status === "sending" ? t("join.sending") : t("join.submit")}
        </button>
        {errors.form && (
          <p role="alert" className="text-sm text-rose-300">
            {errors.form}
          </p>
        )}
      </div>
    </form>
  );
}
