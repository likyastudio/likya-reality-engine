import type { Metadata } from "next";
import { EmptyState } from "@/components/ui";
import { getViewer } from "@/lib/server";

export const metadata: Metadata = { robots: { index: false } };

/** Shown by the service worker when a page is requested without a connection and is not cached. */
export default async function OfflinePage() {
  const { t } = await getViewer();
  return (
    <div className="wrap pt-16">
      <EmptyState title={t("offline.title")} body={t("offline.body")} action={{ href: "/", label: t("offline.retry") }} />
    </div>
  );
}
