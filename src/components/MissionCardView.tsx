import Link from "next/link";
import type { Viewer } from "@/lib/server";
import type { MissionCard } from "@/services/missions";
import { SceneArt } from "./SceneArt";
import { Difficulty } from "./ui";

const TONE_CHIP: Record<string, string> = { triumph: "chip-gold", bittersweet: "chip-on", shadow: "chip-fiction" };

export function MissionCardView({ mission: m, viewer }: { mission: MissionCard; viewer: Pick<Viewer, "t" | "l"> }) {
  const { t, l } = viewer;
  const locked = m.progress === "locked";
  return (
    <article className={`card group relative flex h-full flex-col overflow-hidden ${locked ? "opacity-70" : ""}`} data-testid="mission-card" data-progress={m.progress}>
      <div className="relative">
        <SceneArt motif={m.artMotif} seed={m.chapter} rounded={false} className="aspect-[2/1] w-full transition-transform duration-700 group-hover:scale-[1.03]" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-900 via-navy-900/10 to-transparent" />
        <p className="eyebrow absolute left-4 top-3 rounded-full bg-navy-950/70 px-2.5 py-1 backdrop-blur">{t("mission.chapter", { n: m.chapter })}</p>
        <span className={`chip absolute right-3 top-3 bg-navy-950/70 backdrop-blur ${m.progress === "completed" ? TONE_CHIP[m.bestTone ?? "bittersweet"] : m.progress === "active" ? "chip-on" : ""}`}>
          {t(`progress.${m.progress}`)}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-2xl font-semibold leading-tight">
          <Link href={`/missions/${m.id}`} className="after:absolute after:inset-0 hover:text-gold-300">
            {l(m.title)}
          </Link>
        </h3>
        <p className="muted mt-1.5 flex-1 text-sm">{l(m.synopsis)}</p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="chip">{l(m.locationName)}</span>
          <span className="chip">{t("mission.minutes", { n: m.durationMin })}</span>
          <Difficulty level={m.difficulty} label={t("mission.difficulty", { n: m.difficulty })} />
          {m.endingsFound > 0 && <span className="chip chip-gold">{t("mission.endingsFound", { n: m.endingsFound, total: m.endingCount })}</span>}
        </div>
        {locked && <p className="mt-3 text-sm text-gold-300">{t("mission.lockedHint", { n: m.requiresCompleted })}</p>}
      </div>
    </article>
  );
}
