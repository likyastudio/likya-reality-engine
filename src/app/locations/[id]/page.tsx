import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckInPanel, SaveButton } from "@/components/LocationActions";
import { SceneArt } from "@/components/SceneArt";
import { TruthBadge } from "@/components/ui";
import { getViewer } from "@/lib/server";
import { recordEvent } from "@/services/analytics";
import { getLocation } from "@/services/world";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const { l } = await getViewer();
  const location = await getLocation(id, null);
  if (!location) return {};
  return { title: l(location.name), description: l(location.summary) };
}

export default async function LocationPage({ params }: Props) {
  const { id } = await params;
  const { t, l, user } = await getViewer();
  const location = await getLocation(id, user?.id ?? null);
  if (!location) notFound();
  await recordEvent(user, "location_viewed", { locationId: location.id });

  const directions = `https://www.openstreetmap.org/?mlat=${location.lat}&mlon=${location.lng}#map=16/${location.lat}/${location.lng}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TouristAttraction",
    name: l(location.name),
    description: l(location.summary),
    geo: { "@type": "GeoCoordinates", latitude: location.lat, longitude: location.lng },
    address: { "@type": "PostalAddress", addressLocality: location.district, addressRegion: "Antalya", addressCountry: "TR" },
    isAccessibleForFree: !location.ticketed,
  };

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <div className="relative isolate">
        <SceneArt motif={location.artMotif} seed={location.name.en.length} rounded={false} className="absolute inset-0 -z-10 h-full w-full opacity-80" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-navy-950/20 to-navy-950" />
        <div className="wrap flex min-h-[40dvh] flex-col justify-end pb-8 pt-20">
          <nav aria-label={t("nav.breadcrumb")} className="text-sm">
            <Link href="/map" className="text-gold-300 hover:underline">← {t("map.title")}</Link>
          </nav>
          <div className="mt-3 flex flex-wrap gap-2">
            <span className="chip bg-navy-950/60">{t(`category.${location.category}`)}</span>
            <span className="chip bg-navy-950/60">{location.district}, Antalya</span>
            <span className="chip bg-navy-950/60">{location.ticketed ? t("location.ticketed") : t("location.free")}</span>
          </div>
          <h1 className="mt-3 text-5xl font-semibold leading-none sm:text-6xl">{l(location.name)}</h1>
          <p className="mt-3 max-w-2xl text-lg">{l(location.summary)}</p>
        </div>
      </div>

      <div className="wrap mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          {location.closureNote && (
            <div role="alert" className="card border-ember-400/60 p-5">
              <span className="chip chip-warn">{t("location.closedChip")}</span>
              <p className="mt-2">{l(location.closureNote)}</p>
            </div>
          )}

          <section aria-labelledby="about-h">
            <h2 id="about-h" className="text-3xl font-semibold">{t("location.about")}</h2>
            <p className="mt-2 text-lg leading-relaxed">{l(location.description)}</p>
          </section>

          <section aria-labelledby="facts-h" className="card p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 id="facts-h" className="text-3xl font-semibold">{t("location.history")}</h2>
              <TruthBadge kind="fact" label={t("truth.fact")} />
            </div>
            <p className="muted mt-1 text-sm">{t("location.historyNote")}</p>
            <ul className="mt-4 space-y-4">
              {location.facts.map((f) => (
                <li key={f.id} className="border-l-2 border-turq-500/60 pl-4">
                  {f.period && <p className="eyebrow !text-turq-300">{f.period}</p>}
                  <p className="mt-0.5">{l(f.statement)}</p>
                  <p className="muted mt-1 text-xs">
                    {t("location.source")}:{" "}
                    <a href={f.source.url} target="_blank" rel="noopener noreferrer" className="underline hover:text-gold-300">
                      {f.source.title} · {f.source.publisher}
                    </a>{" "}
                    · {t("location.accessed", { date: f.source.accessedOn })}
                    {f.source.verification === "indirect" && <span className="ml-1 text-gold-300">· {t("location.indirect")}</span>}
                  </p>
                </li>
              ))}
            </ul>
          </section>

          {location.missions.length > 0 && (
            <section aria-labelledby="stories-h" className="card p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 id="stories-h" className="text-3xl font-semibold">{t("location.stories")}</h2>
                <TruthBadge kind="fiction" label={t("truth.fiction")} />
              </div>
              <p className="muted mt-1 text-sm">{t("location.storiesNote")}</p>
              <ul className="mt-4 space-y-3">
                {location.missions.map((m) => (
                  <li key={m.id}>
                    <Link href={`/missions/${m.id}`} className="block rounded-xl border border-[var(--line)] p-4 transition-colors hover:border-gold-300">
                      <p className="eyebrow">{t("mission.chapter", { n: m.chapter })}</p>
                      <p className="font-display mt-1 text-2xl font-semibold">{l(m.title)}</p>
                      <p className="muted mt-1 text-sm">{l(m.synopsis)}</p>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <aside className="space-y-6">
          <div className="flex flex-wrap gap-3">
            <SaveButton locationId={location.id} saved={location.saved} signedIn={!!user} />
            <a href={directions} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">{t("location.openMap")}</a>
          </div>

          <section className="card p-5" aria-labelledby="visit-h">
            <h2 id="visit-h" className="text-2xl font-semibold">{t("location.visiting")}</h2>
            <p className="mt-2 text-sm">{l(location.accessInfo)}</p>
            {location.officialUrl && (
              <a href={location.officialUrl} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-sm text-gold-300 underline">
                {t("location.official")}
              </a>
            )}
            <hr className="rule my-4" />
            <h3 className="text-xl font-semibold text-turq-300">{t("location.safety")}</h3>
            <p className="mt-1 text-sm">{l(location.safetyNotes)}</p>
            <ul className="muted mt-3 list-disc space-y-1 pl-5 text-xs">
              <li>{t("safety.rule1")}</li>
              <li>{t("safety.rule2")}</li>
              <li>{t("safety.rule3")}</li>
            </ul>
          </section>

          <CheckInPanel
            locationId={location.id}
            signedIn={!!user}
            checkedInMethod={location.checkInMethod}
            closed={!!location.closureNote}
            hasFieldClue={location.missions.length > 0}
          />
        </aside>
      </div>
    </article>
  );
}
