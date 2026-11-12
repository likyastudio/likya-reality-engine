"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, errorCode } from "@/lib/client";
import { useI18n } from "./I18nProvider";
import { ensurePlayer } from "./LocationActions";

export function StartMissionButton({
  missionId,
  signedIn,
  mode,
  className = "btn btn-gold",
}: {
  missionId: string;
  signedIn: boolean;
  mode: "start" | "continue" | "replay";
  className?: string;
}) {
  const { t, err } = useI18n();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const go = async () => {
    setBusy(true);
    setError(null);
    try {
      await ensurePlayer(signedIn);
      await api(`/api/missions/${missionId}/start`, { body: { restart: mode === "replay" } });
      router.push(`/play/${missionId}`);
      router.refresh();
    } catch (e) {
      setError(err(errorCode(e)));
      setBusy(false);
    }
  };

  const label = mode === "continue" ? t("mission.continue") : mode === "replay" ? t("mission.replay") : signedIn ? t("mission.start") : t("mission.startGuest");
  return (
    <span className="inline-flex flex-col gap-1.5">
      <button type="button" className={className} onClick={go} disabled={busy} data-testid={`mission-${mode}`}>
        {busy ? t("common.working") : label}
      </button>
      {error && (
        <span role="alert" className="text-sm text-[#ffc5b5]">
          {error}
        </span>
      )}
    </span>
  );
}
