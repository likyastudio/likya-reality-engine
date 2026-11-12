import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SceneArt } from "@/components/SceneArt";
import { StartMissionButton } from "@/components/StartMissionButton";
import { Difficulty, TruthBadge } from "@/components/ui";
import { getViewer } from "@/lib/server";
import { getMissionDetail } from "@/services/missions";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const { l } = await getViewer();
  const mission = await getMissionDetail(id, null);
  if (!mission) return {};
  return { title: l(mission.title), description: l(mission.synopsis) };
}

export default async function MissionPage({ params }: Props) {
  const { id } = await params;
  const { t, l, user } = await getViewer();
  const m = await getMissionDetail(id, user?.id ?? null);
  if (!m) notFound();
  const locked = m.progress === "locked";

  return (
    <article>
      <div className="relative isolate">
        <SceneArt motif={m.artMotif} seed={m.chapter} rounded={false} className="absolute inset-0 -z-10 h-full w-full opacity-80" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-navy-950/20 to-navy-950" />
        <div className="wrap flex min-h-[44dvh] flex-col justify-end pb-8 pt-20">
          <nav aria-label={t("nav.breadcrumb")} className="text-sm">
            <Link href="/missions" className="text-gold-300 hover:underline">← {t("missions.title")}</Link>
          </nav>
          <p className="eyebrow mt-3">{t("mission.chapter", { n: m.chapter })} · {t(`progress.${m.progress}`)}</p>
          <h1 className="mt-2 text-5xl font-semibold leading-none sm:text-6xl">{l(m.title)}</h1>
          <p className="mt-3 max-w-2xl text-lg">{l(m.synopsis)}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href={`/locations/${m.locationId}`} className="chip bg-navy-950/60 hover:!border-gold-300">{l(m.locationName)}</Link>
            <span className="chip bg-navy-950/60">{t("mission.minutes", { n: m.durationMin })}</span>
            <span className="chip bg-navy-950/60">{t("mission.clues", { n: m.clueCount })}</span>
            <span className="chip bg-navy-950/60">{t("mission.endings", { n: m.endingCount })}</span>
            <Difficulty level={m.difficulty} label={t("mission.difficulty", { n: m.difficulty })} />
          </div>
          <div className="mt-6 flex flex-wrap items-start gap-3">
            {locked ? (
              <p className="card border-gold-400/50 px-4 py-3 text-sm text-gold-300" role="status">{t("mission.lockedHint", { n: m.requiresCompleted })}</p>
            ) : (
              <>
                {m.progress === "active" && <Link href={`/play/${m.id}`} className="btn btn-gold" data-testid="mission-resume">{t("mission.continue")}</Link>}
                {m.progress === "new" && <StartMissionButton missionId={m.id} signedIn={!!user} mode="start" />}
                {(m.progress === "completed" || m.progress === "active") && (
                  <StartMissionButton missionId={m.id} signedIn={!!user} mode="replay" className={m.progress === "completed" ? "btn btn-gold" : "btn btn-ghost"} />
                )}
              </>
            )}
          </div>
        </div>
      </div>

      <div className="wrap mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          <section className="card p-5" aria-labelledby="premise-h">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 id="premise-h" className="text-3xl font-semibold">{t("mission.premise")}</h2>
              <TruthBadge kind="fiction" label={t("truth.fiction")} />
            </div>
            <p className="mt-3 text-lg leading-relaxed">{l(m.premise)}</p>
            <p className="muted mt-3 text-sm">
              {t("mission.premiseNote")}{" "}
              <Link href={`/locations/${m.locationId}`} className="text-turq-300 underline">{t("mission.seeFacts", { place: l(m.locationName) })}</Link>
            </p>
          </section>

          <section className="card p-5" aria-labelledby="endings-h">
            <h2 id="endings-h" className="text-3xl font-semibold">{t("mission.endingsTitle")}</h2>
            <p className="muted mt-1 text-sm">{t("mission.endingsNote", { found: m.endingsFound, total: m.endingCount })}</p>
            <ul className="mt-4 grid gap-3 sm:grid-cols-3">
              {m.endings.map((e, i) => (
                <li key={i} className={`rounded-xl border p-3 text-center ${e.found ? "border-gold-300/70" : "border-dashed border-[var(--line)]"}`}>
                  {e.found ? (
                    <>
                      <p className="eyebrow">{t(`tone.${e.tone}`)}</p>
                      <p className="font-display mt-1 text-xl font-semibold">{l(e.title)}</p>
                    </>
                  ) : (
                    <>
                      <p className="font-display text-3xl text-white/25" aria-hidden="true">?</p>
                      <p className="muted text-sm">{t("mission.endingHidden")}</p>
                    </>
                  )}
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="space-y-6">
          <section className="card p-5" aria-labelledby="cast-h">
            <h2 id="cast-h" className="text-2xl font-semibold">{t("mission.cast")}</h2>
            <ul className="mt-3 space-y-3">
              {m.characters.map((c) => (
                <li key={c.id}>
                  <Link href={`/characters#${c.id}`} className="flex items-center gap-3 hover:text-gold-300">
                    <span aria-hidden="true" className="font-display grid h-11 w-11 shrink-0 place-items-center rounded-full border text-xl font-semibold" style={{ borderColor: c.accent, color: c.accent }}>
                      {c.name.replace(/^(Dr\.|Prof\.|Kaptan)\s+/, "").charAt(0)}
                    </span>
                    <span>
                      <span className="block font-semibold">{c.name}</span>
                      <span className="muted block text-sm">{l(c.role)}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section className="card p-5" aria-labelledby="onsite-h">
            <h2 id="onsite-h" className="text-2xl font-semibold">{t("mission.onSite")}</h2>
            <p className="muted mt-2 text-sm">{t("mission.onSiteBody")}</p>
            <p className="mt-3 text-sm">
              {m.checkedIn ? <span className="chip chip-on">{t("mission.fieldHave")}</span> : <span className="chip">{t("mission.fieldMissing")}</span>}
            </p>
            <Link href={`/locations/${m.locationId}`} className="btn btn-ghost mt-4 text-sm">{t("mission.goLocation")}</Link>
          </section>
        </aside>
      </div>
    </article>
  );
}
