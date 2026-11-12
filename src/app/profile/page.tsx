import type { Metadata } from "next";
import Link from "next/link";
import { LogoutButton } from "@/components/AuthForms";
import { SceneArt } from "@/components/SceneArt";
import { PageHeader, Stat } from "@/components/ui";
import { requireViewer } from "@/lib/server";
import { getProfile } from "@/services/journal";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await requireViewer("/profile");
  return { title: t("profile.title"), robots: { index: false } };
}

const ICONS: Record<string, string> = {
  footprint: "👣", compass: "🧭", crown: "♛", lantern: "🏮", branch: "⑂", scroll: "📜", magnifier: "🔍", pin: "📍", map: "🗺", bookmark: "🔖", star: "★",
};

export default async function ProfilePage() {
  const { t, l, user, locale } = await requireViewer("/profile");
  const profile = await getProfile(user.id);
  const fmt = new Intl.DateTimeFormat(locale === "tr" ? "tr-TR" : "en-GB", { day: "numeric", month: "long", year: "numeric" });
  const earned = profile.achievements.filter((a) => a.earnedAt).length;

  return (
    <>
      <PageHeader eyebrow={t("profile.eyebrow")} title={user.displayName} lead={user.isGuest ? t("profile.guestLead") : t("profile.memberSince", { date: fmt.format(user.createdAt) })}>
        <div className="mt-5 flex flex-wrap gap-3">
          {user.isGuest && <Link href="/settings#account" className="btn btn-gold">{t("profile.keepProgress")}</Link>}
          <Link href="/settings" className="btn btn-ghost">{t("nav.settings")}</Link>
          {(user.role === "admin" || user.role === "editor") && <Link href="/admin" className="btn btn-ghost">{t("nav.admin")}</Link>}
          <LogoutButton />
        </div>
      </PageHeader>

      <div className="wrap mt-8 space-y-10">
        <section aria-label={t("profile.stats")} className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <Stat value={profile.stats.missionsCompleted} label={t("profile.statCompleted")} />
          <Stat value={profile.stats.triumphs} label={t("profile.statTriumphs")} />
          <Stat value={profile.stats.endingsDiscovered} label={t("profile.statEndings")} />
          <Stat value={profile.stats.evidenceCollected} label={t("profile.statClues")} />
          <Stat value={profile.stats.checkIns} label={t("profile.statCheckIns")} />
          <Stat value={profile.stats.totalScore} label={t("profile.statScore")} />
        </section>

        <section aria-labelledby="ach-h">
          <div className="flex items-end justify-between gap-3">
            <h2 id="ach-h" className="text-3xl font-semibold">{t("profile.achievements")}</h2>
            <span className="chip chip-gold" data-testid="achievement-count">{earned} / {profile.achievements.length}</span>
          </div>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {profile.achievements.map((a) => (
              <li key={a.id} className={`card flex gap-3 p-4 ${a.earnedAt ? "!border-gold-300/60" : "opacity-75"}`} data-earned={!!a.earnedAt}>
                <span aria-hidden="true" className={`grid h-12 w-12 shrink-0 place-items-center rounded-full border text-xl ${a.earnedAt ? "border-gold-300 bg-gold-300/10" : "border-[var(--line)] grayscale"}`}>
                  {ICONS[a.icon] ?? "★"}
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold">{l(a.title)}</h3>
                  <p className="muted text-sm">{l(a.description)}</p>
                  {a.earnedAt ? (
                    <p className="mt-1 text-xs text-gold-300">{t("profile.earnedOn", { date: fmt.format(a.earnedAt) })}</p>
                  ) : (
                    <div className="mt-2" aria-label={t("profile.progress", { n: a.progress.current, total: a.progress.target })}>
                      <div className="h-1 overflow-hidden rounded-full bg-white/10">
                        <div className="h-full bg-turq-500" style={{ width: `${(a.progress.current / a.progress.target) * 100}%` }} />
                      </div>
                      <p className="muted mt-1 text-xs">{a.progress.current} / {a.progress.target}</p>
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="done-h">
          <h2 id="done-h" className="text-3xl font-semibold">{t("profile.completed")}</h2>
          {profile.completed.length === 0 ? (
            <p className="muted mt-2">{t("profile.noCompleted")} <Link href="/missions" className="text-gold-300 underline">{t("home.allMissions")}</Link></p>
          ) : (
            <ul className="mt-4 space-y-3">
              {profile.completed.map((m) => (
                <li key={m.missionId} className="card flex flex-wrap items-center gap-3 p-4">
                  <div className="min-w-0 flex-1">
                    <p className="eyebrow">{t("mission.chapter", { n: m.chapter })}</p>
                    <Link href={`/missions/${m.missionId}`} className="font-display text-2xl font-semibold hover:text-gold-300">{l(m.title)}</Link>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {m.endings.map((e) => (
                      <span key={e.key} className={`chip ${e.tone === "triumph" ? "chip-gold" : e.tone === "shadow" ? "chip-fiction" : "chip-on"}`}>{e.title ? l(e.title) : e.key}</span>
                    ))}
                    <span className="chip">{t("play.score", { n: m.bestScore })}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="grid gap-8 lg:grid-cols-2">
          <section aria-labelledby="saved-h">
            <h2 id="saved-h" className="text-3xl font-semibold">{t("profile.saved")}</h2>
            {profile.saved.length === 0 ? (
              <p className="muted mt-2">{t("profile.noSaved")} <Link href="/map" className="text-gold-300 underline">{t("home.explore")}</Link></p>
            ) : (
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {profile.saved.map((s) => (
                  <li key={s.locationId}>
                    <Link href={`/locations/${s.locationId}`} className="card block overflow-hidden transition-colors hover:!border-gold-300">
                      <SceneArt motif={s.artMotif} seed={s.locationId.length} rounded={false} className="aspect-[3/1] w-full" />
                      <span className="font-display block p-3 text-xl font-semibold">{l(s.name)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section aria-labelledby="visits-h">
            <h2 id="visits-h" className="text-3xl font-semibold">{t("profile.visits")}</h2>
            {profile.checkIns.length === 0 ? (
              <p className="muted mt-2">{t("profile.noVisits")}</p>
            ) : (
              <ul className="mt-4 space-y-2">
                {profile.checkIns.map((c) => (
                  <li key={c.locationId} className="card flex items-center justify-between gap-3 px-4 py-3">
                    <Link href={`/locations/${c.locationId}`} className="font-semibold hover:text-gold-300">{l(c.name)}</Link>
                    <span className="muted text-sm">{t(`method.${c.method}`)} · {fmt.format(c.createdAt)}</span>
                  </li>
                ))}
              </ul>
            )}
            <p className="muted mt-3 text-xs">{t("checkin.privacy")}</p>
          </section>
        </div>
      </div>
    </>
  );
}
