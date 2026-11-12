"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, ApiError, errorCode } from "@/lib/client";
import type { CheckInResult } from "@/services/world";
import { useI18n } from "./I18nProvider";
import { useToast } from "./Toaster";

/** Creates a guest account on first use so a visitor can play without registering. */
export async function ensurePlayer(signedIn: boolean): Promise<void> {
  if (!signedIn) await api("/api/auth/guest", { method: "POST" });
}

export function SaveButton({ locationId, saved: initial, signedIn }: { locationId: string; saved: boolean; signedIn: boolean }) {
  const { t, err } = useI18n();
  const toast = useToast();
  const router = useRouter();
  const [saved, setSaved] = useState(initial);
  const [busy, setBusy] = useState(false);

  const toggle = async () => {
    setBusy(true);
    try {
      await ensurePlayer(signedIn);
      const res = await api<{ saved: boolean; newAchievements: { id: string; title: { tr: string; en: string } }[] }>(`/api/locations/${locationId}/save`, { body: { saved: !saved } });
      setSaved(res.saved);
      toast({ title: res.saved ? t("location.savedToast") : t("location.unsavedToast"), tone: "success" });
      router.refresh();
    } catch (e) {
      toast({ title: err(errorCode(e)), tone: "error" });
    } finally {
      setBusy(false);
    }
  };

  return (
    <button type="button" className={`btn ${saved ? "btn-turq" : "btn-ghost"}`} onClick={toggle} disabled={busy} aria-pressed={saved}>
      <span aria-hidden="true">{saved ? "★" : "☆"}</span>
      {saved ? t("location.saved") : t("location.save")}
    </button>
  );
}

export function CheckInPanel({
  locationId,
  signedIn,
  checkedInMethod,
  closed,
  hasFieldClue,
}: {
  locationId: string;
  signedIn: boolean;
  checkedInMethod: string | null;
  closed: boolean;
  hasFieldClue: boolean;
}) {
  const { t, l, err } = useI18n();
  const toast = useToast();
  const router = useRouter();
  const [busy, setBusy] = useState<"geo" | "manual" | null>(null);
  const [message, setMessage] = useState<{ tone: "ok" | "warn"; text: string } | null>(null);
  const [pledge, setPledge] = useState(false);
  const [method, setMethod] = useState(checkedInMethod);

  const finish = (res: CheckInResult) => {
    setMethod(res.method);
    setMessage({ tone: "ok", text: res.alreadyCheckedIn ? t("checkin.already") : t("checkin.done") });
    for (const e of res.fieldEvidence) toast({ title: t("play.newClue"), body: l(e.name), tone: "gold" });
    for (const a of res.newAchievements) toast({ title: t("achievement.earned"), body: l(a.title), tone: "gold" });
    router.refresh();
  };

  const submit = async (body: unknown, kind: "geo" | "manual") => {
    setBusy(kind);
    setMessage(null);
    try {
      await ensurePlayer(signedIn);
      finish(await api<CheckInResult>(`/api/locations/${locationId}/checkin`, { body }));
    } catch (e) {
      if (e instanceof ApiError && e.code === "outside_geofence") {
        const d = (e.details as { distanceM?: number } | undefined)?.distanceM;
        setMessage({ tone: "warn", text: t("checkin.outside", { d: d !== undefined ? (d >= 1000 ? `${(d / 1000).toFixed(1)} km` : `${d} m`) : "?" }) });
      } else setMessage({ tone: "warn", text: err(errorCode(e)) });
    } finally {
      setBusy(null);
    }
  };

  const byGps = () => {
    if (!("geolocation" in navigator)) return setMessage({ tone: "warn", text: t("geo.unavailable") });
    setBusy("geo");
    setMessage(null);
    navigator.geolocation.getCurrentPosition(
      (p) => submit({ method: "geo", lat: p.coords.latitude, lng: p.coords.longitude, accuracy: p.coords.accuracy }, "geo"),
      (e) => {
        setBusy(null);
        setMessage({ tone: "warn", text: e.code === e.PERMISSION_DENIED ? t("geo.denied") : t("geo.unavailable") });
      },
      { enableHighAccuracy: true, timeout: 12_000, maximumAge: 30_000 },
    );
  };

  return (
    <section className="card p-5" aria-labelledby="checkin-h" data-testid="checkin-panel">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="checkin-h" className="text-2xl font-semibold">{t("checkin.title")}</h2>
        {method && <span className="chip chip-on" data-testid="checkin-status">{t("checkin.status", { method: t(`method.${method}`) })}</span>}
      </div>
      <p className="muted mt-1.5 text-sm">{closed ? t("checkin.closedLead") : t("checkin.lead")}</p>
      {hasFieldClue && !method && <p className="mt-2 text-sm text-gold-300">{t("checkin.fieldClue")}</p>}

      {!method && (
        <>
          <label className="mt-4 flex cursor-pointer items-start gap-3 text-sm">
            <input type="checkbox" className="mt-0.5 h-5 w-5 shrink-0 accent-[#3fd0c9]" checked={pledge} onChange={(e) => setPledge(e.target.checked)} />
            <span>{closed ? t("checkin.pledgeRemote") : t("checkin.pledge")}</span>
          </label>
          <div className="mt-4 flex flex-wrap gap-3">
            {!closed && (
              <button type="button" className="btn btn-turq" onClick={byGps} disabled={!pledge || busy !== null}>
                {busy === "geo" ? t("common.working") : t("checkin.gps")}
              </button>
            )}
            <button type="button" className="btn btn-ghost" onClick={() => submit({ method: "manual" }, "manual")} disabled={!pledge || busy !== null}>
              {busy === "manual" ? t("common.working") : closed ? t("checkin.remote") : t("checkin.manual")}
            </button>
          </div>
          <p className="muted mt-3 text-xs">{t("checkin.privacy")}</p>
        </>
      )}
      {message && (
        <p role="status" className={`mt-3 text-sm ${message.tone === "ok" ? "text-turq-300" : "text-[#ffc5b5]"}`}>
          {message.text}
        </p>
      )}
    </section>
  );
}
