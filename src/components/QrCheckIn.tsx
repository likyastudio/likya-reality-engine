"use client";

import Link from "next/link";
import { useState } from "react";
import { api, errorCode } from "@/lib/client";
import type { CheckInResult } from "@/services/world";
import { useI18n } from "./I18nProvider";
import { ensurePlayer } from "./LocationActions";

export function QrCheckIn({ token, locationId, signedIn }: { token: string; locationId: string; signedIn: boolean }) {
  const { t, l, err } = useI18n();
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<CheckInResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const confirm = async () => {
    setBusy(true);
    setError(null);
    try {
      await ensurePlayer(signedIn);
      setResult(await api<CheckInResult>(`/api/qr/${encodeURIComponent(token)}`, { method: "POST" }));
    } catch (e) {
      setError(err(errorCode(e)));
    } finally {
      setBusy(false);
    }
  };

  if (result) {
    return (
      <div role="status" data-testid="qr-done">
        <p className="text-turq-300">{result.alreadyCheckedIn ? t("checkin.already") : t("checkin.done")}</p>
        {result.fieldEvidence.length > 0 && (
          <ul className="mt-3 space-y-2 text-left">
            {result.fieldEvidence.map((e) => (
              <li key={e.id} className="rounded-xl border border-gold-300/60 p-3">
                <p className="eyebrow">{t("play.newClue")}</p>
                <p className="font-semibold">{l(e.name)}</p>
              </li>
            ))}
          </ul>
        )}
        <Link href={`/locations/${locationId}`} className="btn btn-gold mt-5">{t("map.openLocation")}</Link>
      </div>
    );
  }

  return (
    <div>
      <button type="button" className="btn btn-gold" onClick={confirm} disabled={busy} data-testid="qr-confirm">
        {busy ? t("common.working") : signedIn ? t("qr.confirm") : t("qr.confirmGuest")}
      </button>
      {error && <p role="alert" className="mt-3 text-sm text-[#ffc5b5]">{error}</p>}
    </div>
  );
}
