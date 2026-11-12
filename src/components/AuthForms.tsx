"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { api, ApiError, errorCode } from "@/lib/client";
import { safeNext } from "@/lib/nav";
import { useI18n } from "./I18nProvider";

function fieldErrors(e: unknown): Record<string, string> {
  if (!(e instanceof ApiError) || e.code !== "validation_error" || !Array.isArray(e.details)) return {};
  const out: Record<string, string> = {};
  for (const d of e.details as { path: string; message: string }[]) if (!out[d.path]) out[d.path] = d.message;
  return out;
}

export function AuthForm({ mode, next }: { mode: "login" | "register"; next?: string }) {
  const { t, err } = useI18n();
  const router = useRouter();
  const [busy, setBusy] = useState<"form" | "guest" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const dest = safeNext(next);

  const done = () => {
    router.replace(dest);
    router.refresh();
  };

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setBusy("form");
    setError(null);
    setErrors({});
    try {
      await api(`/api/auth/${mode}`, { body: data });
      done();
    } catch (e2) {
      const fe = fieldErrors(e2);
      setErrors(fe);
      setError(Object.keys(fe).length ? t("auth.fixFields") : err(errorCode(e2)));
      setBusy(null);
    }
  };

  const guest = async () => {
    setBusy("guest");
    setError(null);
    try {
      await api("/api/auth/guest", { method: "POST" });
      done();
    } catch (e2) {
      setError(err(errorCode(e2)));
      setBusy(null);
    }
  };

  const fe = (name: string, key: string) => (errors[name] ? <p id={`${name}-err`} className="mt-1 text-sm text-[#ffc5b5]">{t(key)}</p> : null);

  return (
    <div className="card mx-auto max-w-md p-6 sm:p-8">
      <form onSubmit={submit} noValidate className="space-y-4" aria-describedby={error ? "form-error" : undefined}>
        {mode === "register" && (
          <div>
            <label htmlFor="displayName" className="label">{t("auth.displayName")}</label>
            <input id="displayName" name="displayName" className="field" required minLength={2} maxLength={40} autoComplete="nickname" aria-invalid={!!errors.displayName} aria-describedby={errors.displayName ? "displayName-err" : undefined} />
            {fe("displayName", "auth.errName")}
          </div>
        )}
        <div>
          <label htmlFor="email" className="label">{t("auth.email")}</label>
          <input id="email" name="email" type="email" className="field" required autoComplete="email" inputMode="email" aria-invalid={!!errors.email} aria-describedby={errors.email ? "email-err" : undefined} />
          {fe("email", "auth.errEmail")}
        </div>
        <div>
          <label htmlFor="password" className="label">{t("auth.password")}</label>
          <input id="password" name="password" type="password" className="field" required minLength={mode === "register" ? 10 : 1} autoComplete={mode === "register" ? "new-password" : "current-password"} aria-invalid={!!errors.password} aria-describedby={mode === "register" ? "password-help" : undefined} />
          {mode === "register" && <p id="password-help" className={`mt-1 text-sm ${errors.password ? "text-[#ffc5b5]" : "muted"}`}>{t("auth.passwordHelp")}</p>}
        </div>
        {error && <p id="form-error" role="alert" className="rounded-xl border border-ember-400/60 bg-ember-400/10 px-4 py-3 text-sm">{error}</p>}
        <button type="submit" className="btn btn-gold w-full" disabled={busy !== null}>
          {busy === "form" ? t("common.working") : mode === "login" ? t("auth.signIn") : t("auth.createAccount")}
        </button>
      </form>

      <div className="my-5 flex items-center gap-3 text-xs uppercase tracking-widest text-[var(--ink-soft)]">
        <hr className="rule flex-1" />
        {t("auth.or")}
        <hr className="rule flex-1" />
      </div>

      <button type="button" className="btn btn-ghost w-full" onClick={guest} disabled={busy !== null} data-testid="guest">
        {busy === "guest" ? t("common.working") : t("auth.guest")}
      </button>
      <p className="muted mt-2 text-center text-xs">{t("auth.guestNote")}</p>

      <p className="mt-6 text-center text-sm">
        {mode === "login" ? t("auth.noAccount") : t("auth.haveAccount")}{" "}
        <Link href={`/${mode === "login" ? "register" : "login"}${next ? `?next=${encodeURIComponent(dest)}` : ""}`} className="text-gold-300 underline">
          {mode === "login" ? t("auth.createAccount") : t("auth.signIn")}
        </Link>
      </p>
    </div>
  );
}

export function LogoutButton() {
  const { t } = useI18n();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      className="btn btn-ghost"
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        await api("/api/auth/logout", { method: "POST" }).catch(() => undefined);
        router.replace("/");
        router.refresh();
      }}
    >
      {t("auth.signOut")}
    </button>
  );
}
