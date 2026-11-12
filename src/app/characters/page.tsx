import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState, PageHeader, TruthBadge } from "@/components/ui";
import { getViewer } from "@/lib/server";
import { listCharacters } from "@/services/journal";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getViewer();
  return { title: t("characters.title"), description: t("characters.lead") };
}

export default async function CharactersPage() {
  const { t, l, user } = await getViewer();
  const characters = await listCharacters(user?.id ?? null);

  return (
    <>
      <PageHeader eyebrow={t("characters.eyebrow")} title={t("characters.title")} lead={t("characters.lead")}>
        <div className="mt-4">
          <TruthBadge kind="fiction" label={t("characters.allFictional")} />
        </div>
      </PageHeader>
      <div className="wrap mt-8">
        {characters.length === 0 ? (
          <EmptyState title={t("characters.emptyTitle")} body={t("characters.emptyBody")} />
        ) : (
          <ul className="grid gap-5 md:grid-cols-2">
            {characters.map((c) => (
              <li key={c.id} id={c.id} className="card scroll-mt-24 p-5">
                <div className="flex items-center gap-4">
                  <span
                    aria-hidden="true"
                    className="font-display grid h-16 w-16 shrink-0 place-items-center rounded-full border-2 text-3xl font-semibold"
                    style={{ borderColor: c.accent, color: c.accent, background: `${c.accent}14` }}
                  >
                    {c.name.replace(/^(Dr\.|Prof\.|Kaptan)\s+/, "").charAt(0)}
                  </span>
                  <div className="min-w-0">
                    <h2 className="text-2xl font-semibold leading-tight">{c.name}</h2>
                    <p className="text-sm" style={{ color: c.accent }}>{l(c.role)}</p>
                  </div>
                  <span className={`chip ml-auto shrink-0 ${c.met ? "chip-on" : ""}`}>{c.met ? t("characters.met") : t("characters.notMet")}</span>
                </div>
                <p className="mt-4">{l(c.bio)}</p>
                <p className="muted mt-2 text-sm">
                  <span className="font-semibold text-[var(--ink)]">{t("characters.voice")}:</span> {l(c.voice)}
                </p>
                {c.missions.length > 0 && (
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <span className="muted text-xs uppercase tracking-wider">{t("characters.appearsIn")}</span>
                    {c.missions.map((m) => (
                      <Link key={m.id} href={`/missions/${m.id}`} className="chip hover:!border-gold-300" title={l(m.title)}>
                        {t("mission.chapterShort", { n: m.chapter })}
                      </Link>
                    ))}
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
