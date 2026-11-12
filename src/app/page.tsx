import Link from "next/link";
import { MissionCardView } from "@/components/MissionCardView";
import { SceneArt } from "@/components/SceneArt";
import { Stat, TruthBadge } from "@/components/ui";
import { getViewer } from "@/lib/server";
import { getPlayerStats } from "@/services/achievements";
import { listMissions } from "@/services/missions";
import { listLocations } from "@/services/world";

export default async function HomePage({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  const viewer = await getViewer();
  const { t, l, user } = viewer;
  const { denied } = await searchParams;
  const [missions, locations, stats] = await Promise.all([
    listMissions(user?.id ?? null),
    listLocations(user?.id ?? null),
    user ? getPlayerStats(user.id) : Promise.resolve(null),
  ]);
  const next = missions.find((m) => m.progress === "active") ?? missions.find((m) => m.progress === "new") ?? null;
  const featured = missions.filter((m) => m.id !== next?.id).slice(0, 3);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "LIKYA: Reality Engine | Antalya Edition",
    applicationCategory: "GameApplication",
    operatingSystem: "Any",
    inLanguage: ["tr", "en"],
    description: t("meta.description"),
    offers: { "@type": "Offer", price: "0", priceCurrency: "TRY" },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      {denied && (
        <div className="wrap pt-4">
          <p role="alert" className="card border-ember-400/60 px-4 py-3 text-sm">{t("admin.denied")}</p>
        </div>
      )}

      <section className="relative isolate overflow-hidden">
        <SceneArt motif="gate" seed={3} rounded={false} className="absolute inset-0 -z-10 h-full w-full opacity-70" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-navy-950/30 via-navy-950/55 to-navy-950" />
        <div className="wrap flex min-h-[78dvh] flex-col justify-end pb-12 pt-24 sm:min-h-[70dvh]">
          <p className="eyebrow animate-fade">{t("home.eyebrow")}</p>
          <h1 className="mt-3 max-w-3xl animate-rise text-5xl font-semibold leading-[0.98] sm:text-7xl">
            {t("home.title1")} <em className="text-gold-300">{t("home.title2")}</em>
          </h1>
          <p className="mt-5 max-w-xl animate-rise text-lg text-[var(--ink)]/90 [animation-delay:120ms]">{t("home.lead")}</p>
          <div className="mt-7 flex animate-rise flex-wrap gap-3 [animation-delay:220ms]">
            {next ? (
              <Link href={`/missions/${next.id}`} className="btn btn-gold">
                {next.progress === "active" ? t("home.continue") : t("home.begin")}
              </Link>
            ) : (
              <Link href="/missions" className="btn btn-gold">{t("home.replay")}</Link>
            )}
            <Link href="/map" className="btn btn-ghost">{t("home.explore")}</Link>
          </div>
          <dl className="mt-9 flex flex-wrap gap-x-8 gap-y-2 text-sm">
            <div className="flex items-baseline gap-2">
              <dt className="muted">{t("home.statMissions")}</dt>
              <dd className="font-display text-2xl text-gold-300">{missions.length}</dd>
            </div>
            <div className="flex items-baseline gap-2">
              <dt className="muted">{t("home.statLocations")}</dt>
              <dd className="font-display text-2xl text-gold-300">{locations.length}</dd>
            </div>
            <div className="flex items-baseline gap-2">
              <dt className="muted">{t("home.statLanguages")}</dt>
              <dd className="font-display text-2xl text-gold-300">TR · EN</dd>
            </div>
          </dl>
        </div>
      </section>

      {next && (
        <section className="wrap -mt-4" aria-labelledby="next-h">
          <div className="card grid overflow-hidden md:grid-cols-[1.1fr_1fr]">
            <SceneArt motif={next.artMotif} seed={next.chapter} rounded={false} className="aspect-[2/1] h-full w-full md:aspect-auto" />
            <div className="p-5 sm:p-7">
              <p className="eyebrow">{next.progress === "active" ? t("home.inProgress") : t("home.nextUp")} · {t("mission.chapter", { n: next.chapter })}</p>
              <h2 id="next-h" className="mt-2 text-3xl font-semibold sm:text-4xl">{l(next.title)}</h2>
              <p className="muted mt-2">{l(next.synopsis)}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="chip">{l(next.locationName)}</span>
                <span className="chip">{t("mission.minutes", { n: next.durationMin })}</span>
                <span className="chip">{t("mission.clues", { n: next.clueCount })}</span>
              </div>
              <Link href={`/missions/${next.id}`} className="btn btn-gold mt-5">
                {next.progress === "active" ? t("home.continue") : t("mission.open")}
              </Link>
            </div>
          </div>
        </section>
      )}

      {stats && stats.evidenceCollected > 0 && (
        <section className="wrap mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4" aria-label={t("profile.stats")}>
          <Stat value={stats.missionsCompleted} label={t("profile.statCompleted")} />
          <Stat value={stats.evidenceCollected} label={t("profile.statClues")} />
          <Stat value={stats.endingsDiscovered} label={t("profile.statEndings")} />
          <Stat value={stats.checkIns} label={t("profile.statCheckIns")} />
        </section>
      )}

      <section className="wrap mt-14" aria-labelledby="how-h">
        <p className="eyebrow">{t("home.howEyebrow")}</p>
        <h2 id="how-h" className="mt-2 text-3xl font-semibold sm:text-4xl">{t("home.howTitle")}</h2>
        <ol className="mt-6 grid gap-4 md:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <li key={n} className="card p-5">
              <p className="font-display text-5xl font-semibold text-turq-400/80">{n}</p>
              <h3 className="mt-2 text-2xl font-semibold">{t(`home.step${n}Title`)}</h3>
              <p className="muted mt-1.5 text-sm">{t(`home.step${n}Body`)}</p>
            </li>
          ))}
        </ol>
      </section>

      {featured.length > 0 && (
        <section className="wrap mt-14" aria-labelledby="missions-h">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow">{t("home.missionsEyebrow")}</p>
              <h2 id="missions-h" className="mt-2 text-3xl font-semibold sm:text-4xl">{t("home.missionsTitle")}</h2>
            </div>
            <Link href="/missions" className="btn btn-ghost shrink-0">{t("home.allMissions")}</Link>
          </div>
          <ul className="mt-6 grid gap-5 md:grid-cols-3">
            {featured.map((m) => (
              <li key={m.id} className="relative">
                <MissionCardView mission={m} viewer={viewer} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="wrap mt-14 grid gap-5 md:grid-cols-2" aria-label={t("home.principles")}>
        <div className="card p-6">
          <div className="flex flex-wrap gap-2">
            <TruthBadge kind="fact" label={t("truth.fact")} />
            <TruthBadge kind="fiction" label={t("truth.fiction")} />
          </div>
          <h2 className="mt-3 text-3xl font-semibold">{t("home.truthTitle")}</h2>
          <p className="muted mt-2">{t("home.truthBody")}</p>
        </div>
        <div className="card p-6">
          <span className="chip chip-on">{t("home.safetyChip")}</span>
          <h2 className="mt-3 text-3xl font-semibold">{t("home.safetyTitle")}</h2>
          <ul className="muted mt-2 list-disc space-y-1 pl-5 text-sm">
            <li>{t("safety.rule1")}</li>
            <li>{t("safety.rule2")}</li>
            <li>{t("safety.rule3")}</li>
            <li>{t("safety.rule4")}</li>
          </ul>
          <Link href="/privacy" className="mt-3 inline-block text-sm text-gold-300 underline">{t("home.safetyLink")}</Link>
        </div>
      </section>
    </>
  );
}
