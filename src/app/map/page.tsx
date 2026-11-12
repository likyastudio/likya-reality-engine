import type { Metadata } from "next";
import { MapExplorer } from "@/components/MapExplorer";
import { EmptyState, PageHeader } from "@/components/ui";
import { getViewer } from "@/lib/server";
import { listLocations, listRouteGuides } from "@/services/world";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getViewer();
  return { title: t("map.title"), description: t("map.lead") };
}

export default async function MapPage() {
  const { t, user } = await getViewer();
  const [locations, routes] = await Promise.all([listLocations(user?.id ?? null), listRouteGuides()]);
  return (
    <>
      <PageHeader eyebrow={t("map.eyebrow")} title={t("map.title")} lead={t("map.lead")} />
      <div className="wrap mt-6">
        {locations.length === 0 ? <EmptyState title={t("map.emptyTitle")} body={t("map.noneBody")} /> : <MapExplorer locations={locations} routes={routes} />}
      </div>
    </>
  );
}
