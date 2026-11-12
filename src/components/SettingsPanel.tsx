"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { UserPrefs } from "@/db/schema";
import type { PublicUser } from "@/lib/auth";
import { api, errorCode } from "@/lib/client";
import { useI18n } from "./I18nProvider";
import { useToast } from "./Toaster";

function Toggle({ id, label, help, checked, onChange }: { id: string; label: string; help?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-start justify-between gap-4 py-3">
      <div>
        <label htmlFor={id} className="font-semibold">{label}</label>
        {help && <p id={`${id}-help`} className="muted text-sm">{help}</p>}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-describedby={help ? `${id}-help` : undefined}
        onClick={() => onChange(!checked)}
        className={`relative mt-0.5 h-7 w-12 shrink-0 rounded-full border transition-colors ${checked ? "border-turq-400 bg-turq-500" : "border-[var(--line-strong)] bg-white/5"}`}
      >
        <span className={`absolute top-0.5 h-5.5 w-5.5 rounded-full bg-sand-100 transition-all ${checked ? "left-[1.45rem]" : "left-0.5"}`} style={{ height: "1.375rem", width: "1.375rem" }} />
      </button>
    </div>
  );
}

export function SettingsPanel({ user, prefs: initial }: { user: PublicUser | null; prefs: UserPrefs }) {
  const { t, locale, err } = useI18n();
  const toast = useToast();
  const router = useRouter();
  const [prefs, setPrefs] = useState<UserPrefs>(initial);
  const [busy, setBusy] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState("");

  const savePrefs = async (patch: { locale?: "tr" | "en"; prefs?: UserPrefs }) => {
    const nextPrefs = { ...prefs, ...(patch.prefs ?? {}) };
    setPrefs(nextPrefs);
    try {
      await api("/api/preferences", { body: { locale: patch.locale, prefs: patch.prefs ? nextPrefs : undefined } });
      toast({ title: t("settings.saved"), tone: "success" });
      router.refresh();
    } catch (e) {
      toast({ title: err(errorCode(e)), tone: "error" });
    }
  };

  const run = async (key: string, fn: () => Promise<void>, okMessage?: string) => {
    setBusy(key);
    try {
      await fn();
      if (okMessage) toast({ title: okMessage, tone: "success" });
    } catch (e) {
      toast({ title: err(errorCode(e)), tone: "error" });
    } finally {
      setBusy(null);
    }
  };

  const onName = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const displayName = String(new FormData(e.currentTarget).get("displayName") ?? "");
    void run("name", async () => {
      await api("/api/account", { method: "PATCH", body: { displayName } });
      router.refresh();
    }, t("settings.saved"));
  };

  const onUpgrade = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    void run("upgrade", async () => {
      await api("/api/account/upgrade", { body: data });
      router.refresh();
    }, t("settings.upgraded"));
  };

  const exportData = () =>
    run("export", async () => {
      const data = await api("/api/account/export");
      const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = "likya-my-data.json";
      a.click();
      URL.revokeObjectURL(url);
    });

  return (
    <div className="space-y-6">
      <section className="card p-5" aria-labelledby="lang-h">
        <h2 id="lang-h" className="text-2xl font-semibold">{t("settings.language")}</h2>
        <div className="mt-3 flex gap-2" role="radiogroup" aria-labelledby="lang-h">
          {(["tr", "en"] as const).map((code) => (
            <button key={code} type="button" role="radio" aria-checked={locale === code} className={`btn ${locale === code ? "btn-gold" : "btn-ghost"}`} onClick={() => savePrefs({ locale: code })}>
              {code === "tr" ? "Türkçe" : "English"}
            </button>
          ))}
        </div>
      </section>

      <section className="card p-5" aria-labelledby="a11y-h">
        <h2 id="a11y-h" className="text-2xl font-semibold">{t("settings.accessibility")}</h2>
        <div className="mt-2 divide-y divide-[var(--line)]">
          <Toggle id="reducedMotion" label={t("settings.reducedMotion")} help={t("settings.reducedMotionHelp")} checked={!!prefs.reducedMotion} onChange={(v) => savePrefs({ prefs: { reducedMotion: v } })} />
          <Toggle id="highContrast" label={t("settings.highContrast")} help={t("settings.highContrastHelp")} checked={!!prefs.highContrast} onChange={(v) => savePrefs({ prefs: { highContrast: v } })} />
          <div className="py-3">
            <p id="scale-h" className="font-semibold">{t("settings.textSize")}</p>
            <div className="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-labelledby="scale-h">
              {(["normal", "large", "xlarge"] as const).map((s) => (
                <button key={s} type="button" role="radio" aria-checked={(prefs.textScale ?? "normal") === s} className={`btn ${(prefs.textScale ?? "normal") === s ? "btn-gold" : "btn-ghost"}`} onClick={() => savePrefs({ prefs: { textScale: s } })}>
                  {t(`settings.scale.${s}`)}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="card p-5" aria-labelledby="privacy-h">
        <h2 id="privacy-h" className="text-2xl font-semibold">{t("settings.privacy")}</h2>
        <div className="mt-2 divide-y divide-[var(--line)]">
          <Toggle id="analyticsOptOut" label={t("settings.analyticsOptOut")} help={t("settings.analyticsOptOutHelp")} checked={!!prefs.analyticsOptOut} onChange={(v) => savePrefs({ prefs: { analyticsOptOut: v } })} />
          <div className="py-3">
            <p className="font-semibold">{t("settings.location")}</p>
            <p className="muted text-sm">{t("settings.locationHelp")}</p>
          </div>
        </div>
        {user && (
          <div className="mt-3 flex flex-wrap gap-3">
            <button type="button" className="btn btn-ghost" disabled={busy !== null} onClick={exportData}>{t("settings.export")}</button>
            <button type="button" className="btn btn-ghost" disabled={busy !== null} onClick={() => run("dialogue", async () => void (await api("/api/account/dialogue", { method: "DELETE" })), t("settings.dialogueCleared"))}>
              {t("settings.clearDialogue")}
            </button>
          </div>
        )}
      </section>

      {user && (
        <section id="account" className="card scroll-mt-24 p-5" aria-labelledby="account-h">
          <h2 id="account-h" className="text-2xl font-semibold">{t("settings.account")}</h2>
          <form onSubmit={onName} className="mt-3 flex flex-wrap items-end gap-3">
            <div className="min-w-0 flex-1">
              <label htmlFor="displayName" className="label">{t("auth.displayName")}</label>
              <input id="displayName" name="displayName" className="field" defaultValue={user.displayName} minLength={2} maxLength={40} required />
            </div>
            <button type="submit" className="btn btn-ghost" disabled={busy !== null}>{t("common.save")}</button>
          </form>

          {user.isGuest ? (
            <form onSubmit={onUpgrade} className="mt-6 space-y-3 rounded-xl border border-gold-300/50 p-4">
              <h3 className="text-xl font-semibold text-gold-300">{t("settings.upgradeTitle")}</h3>
              <p className="muted text-sm">{t("settings.upgradeLead")}</p>
              <div>
                <label htmlFor="up-email" className="label">{t("auth.email")}</label>
                <input id="up-email" name="email" type="email" className="field" required autoComplete="email" />
              </div>
              <div>
                <label htmlFor="up-password" className="label">{t("auth.password")}</label>
                <input id="up-password" name="password" type="password" className="field" required minLength={10} autoComplete="new-password" aria-describedby="up-help" />
                <p id="up-help" className="muted mt-1 text-sm">{t("auth.passwordHelp")}</p>
              </div>
              <button type="submit" className="btn btn-gold" disabled={busy !== null}>{busy === "upgrade" ? t("common.working") : t("settings.upgrade")}</button>
            </form>
          ) : (
            <p className="muted mt-4 text-sm">{t("settings.signedInAs", { email: user.email ?? "" })}</p>
          )}

          <div className="mt-6 rounded-xl border border-ember-400/50 p-4">
            <h3 className="text-xl font-semibold text-[#ffc5b5]">{t("settings.deleteTitle")}</h3>
            <p className="muted mt-1 text-sm">{t("settings.deleteLead")}</p>
            <label htmlFor="confirm-delete" className="label mt-3">{t("settings.deleteConfirmLabel")}</label>
            <div className="flex flex-wrap gap-3">
              <input id="confirm-delete" className="field max-w-48" value={confirmDelete} onChange={(e) => setConfirmDelete(e.target.value)} autoComplete="off" placeholder="DELETE" />
              <button
                type="button"
                className="btn btn-danger"
                disabled={confirmDelete !== "DELETE" || busy !== null}
                onClick={() =>
                  run("delete", async () => {
                    await api("/api/account", { method: "DELETE", body: { confirm: "DELETE" } });
                    router.replace("/");
                    router.refresh();
                  })
                }
              >
                {t("settings.delete")}
              </button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
