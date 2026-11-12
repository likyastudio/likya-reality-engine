import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState, PageHeader, TruthBadge } from "@/components/ui";
import { requireViewer } from "@/lib/server";
import { getJournal } from "@/services/journal";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await requireViewer("/journal");
  return { title: t("journal.title"), robots: { index: false } };
}

const KIND_ICON: Record<string, string> = { object: "◈", document: "▤", testimony: "❝", observation: "◉", photo: "▣" };

export default async function JournalPage({ searchParams }: { searchParams: Promise<{ kind?: string }> }) {
  const { t, l, user, locale } = await requireViewer("/journal");
  const { kind } = await searchParams;
  const journal = await getJournal(user.id);
  const kinds = ["object", "document", "testimony", "observation", "photo"];
  const activeKind = kind && kinds.includes(kind) ? kind : null;
  const withEntries = journal.missions.filter((m) => m.entries.length > 0);
  const fmt = new Intl.DateTimeFormat(locale === "tr" ? "tr-TR" : "en-GB", { day: "numeric", month: "short" });

  return (
    <>
      <PageHeader eyebrow={t("journal.eyebrow")} title={t("journal.title")} lead={t("journal.lead")}>
        <p className="mt-4 text-sm text-gold-300" data-testid="journal-count">{t("journal.count", { n: journal.collected, total: journal.total })}</p>
      </PageHeader>

      <div className="wrap mt-6">
        {withEntries.length === 0 ? (
          <EmptyState title={t("journal.emptyTitle")} body={t("journal.emptyBody")} action={{ href: "/missions", label: t("home.allMissions") }} />
        ) : (
          <>
            <nav aria-label={t("journal.filter")} className="flex flex-wrap gap-2">
              <Link href="/journal" className={`chip ${activeKind === null ? "chip-on" : ""}`} aria-current={activeKind === null ? "page" : undefined}>{t("map.all")}</Link>
              {kinds.map((k) => (
                <Link key={k} href={`/journal?kind=${k}`} className={`chip ${activeKind === k ? "chip-on" : ""}`} aria-current={activeKind === k ? "page" : undefined}>
                  <span aria-hidden="true">{KIND_ICON[k]}</span> {t(`kind.${k}`)}
                </Link>
              ))}
            </nav>

            <div className="mt-6 space-y-8">
              {withEntries.map((m) => {
                const entries = activeKind ? m.entries.filter((e) => e.kind === activeKind) : m.entries;
                const names = new Map(m.entries.map((e) => [e.id, l(e.name)]));
                return (
                  <section key={m.missionId} aria-labelledby={`j-${m.missionId}`}>
                    <div className="flex flex-wrap items-end justify-between gap-2">
                      <div>
                        <p className="eyebrow">{t("mission.chapter", { n: m.chapter })}</p>
                        <h2 id={`j-${m.missionId}`} className="text-3xl font-semibold">
                          <Link href={`/missions/${m.missionId}`} className="hover:text-gold-300">{l(m.title)}</Link>
                        </h2>
                      </div>
                      <span className="chip chip-gold">{t("play.clueCount", { n: m.entries.length, total: m.total })}</span>
                    </div>

                    {entries.length === 0 ? (
                      <p className="muted mt-3 text-sm">{t("journal.noneOfKind")}</p>
                    ) : (
                      <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {entries.map((e) => (
                          <li key={e.id} className="card p-4" data-testid="journal-entry">
                            <div className="flex items-start justify-between gap-2">
                              <h3 className="font-display text-xl font-semibold leading-tight">
                                <span aria-hidden="true" className="mr-1.5 text-gold-300">{KIND_ICON[e.kind]}</span>
                                {l(e.name)}
                              </h3>
                              <time className="muted shrink-0 text-xs" dateTime={new Date(e.collectedAt).toISOString()}>{fmt.format(e.collectedAt)}</time>
                            </div>
                            <p className="muted mt-1.5 text-sm">{l(e.description)}</p>
                            <div className="mt-3 flex flex-wrap gap-2">
                              <span className="chip">{t(`kind.${e.kind}`)}</span>
                              <TruthBadge kind="fiction" label={t("truth.fiction")} />
                            </div>
                            {e.fact && (
                              <div className="mt-3 rounded-lg border border-turq-500/40 bg-turq-500/5 p-3 text-sm">
                                <TruthBadge kind="fact" label={t("journal.realBackground")} />
                                <p className="mt-1.5">{l(e.fact.statement)}</p>
                                <a href={e.fact.sourceUrl} target="_blank" rel="noopener noreferrer" className="muted mt-1 inline-block text-xs underline hover:text-gold-300">{e.fact.sourceTitle}</a>
                              </div>
                            )}
                          </li>
                        ))}
                      </ul>
                    )}

                    {!activeKind && (m.links.length > 0 || m.hiddenLinks > 0) && (
                      <div className="card mt-4 p-4">
                        <h3 className="text-xl font-semibold">{t("journal.connections")}</h3>
                        <ul className="mt-2 space-y-2 text-sm">
                          {m.links.map((link, i) => (
                            <li key={i} className="border-l-2 border-gold-400/60 pl-3">
                              <p className="font-semibold text-gold-300">{names.get(link.from)} ↔ {names.get(link.to)}</p>
                              <p className="muted">{l(link.relation)}</p>
                            </li>
                          ))}
                        </ul>
                        {m.hiddenLinks > 0 && <p className="muted mt-2 text-xs">{t("journal.hiddenLinks", { n: m.hiddenLinks })}</p>}
                      </div>
                    )}
                  </section>
                );
              })}
            </div>
          </>
        )}
      </div>
    </>
  );
}
