import { EmptyState } from "@/components/ui";
import { getViewer } from "@/lib/server";

export default async function NotFound() {
  const { t } = await getViewer();
  return (
    <div className="wrap pt-16">
      <EmptyState title={t("notFound.title")} body={t("notFound.body")} action={{ href: "/", label: t("notFound.home") }} />
    </div>
  );
}
