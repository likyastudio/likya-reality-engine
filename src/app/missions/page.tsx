import type { Metadata } from "next";
import { MissionCardView } from "@/components/MissionCardView";
import { EmptyState, PageHeader } from "@/components/ui";
import { getViewer } from "@/lib/server";
import { listMissions } from "@/services/missions";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getViewer();
  return { title: t("missions.title"), description: t("missions.lead") };
}

export default async function MissionsPage() {
  const viewer = await getViewer();
  const { t, user } = viewer;
  const missions = await listMissions(user?.id ?? null);
  const done = missions.filter((m) => m.progress === "completed").length;

  return (
    <>
      <PageHeader eyebrow={t("missions.eyebrow")} title={t("missions.title")} lead={t("missions.lead")}>
        {missions.length > 0 && (
          <div className="mt-5 max-w-md" aria-label={t("missions.progressLabel", { done, total: missions.length })}>
            <div className="flex justify-between text-sm">
              <span className="muted">{t("missions.progress")}</span>
              <span className="text-gold-300">{done} / {missions.length}</span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10">
              <div className="h-full rounded-full bg-gradient-to-r from-turq-500 to-gold-300" style={{ width: `${(done / missions.length) * 100}%` }} />
            </div>
          </div>
        )}
      </PageHeader>
      <div className="wrap mt-8">
        {missions.length === 0 ? (
          <EmptyState title={t("missions.emptyTitle")} body={t("missions.emptyBody")} action={{ href: "/map", label: t("home.explore") }} />
        ) : (
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {missions.map((m) => (
              <li key={m.id}>
                <MissionCardView mission={m} viewer={viewer} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
