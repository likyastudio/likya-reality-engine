import Link from "next/link";
import { notFound } from "next/navigation";
import { ResourceEditor } from "@/components/admin/ResourceEditor";
import { ADMIN_CONFIG, toEditable } from "@/lib/admin-fields";
import { HttpError } from "@/lib/http";
import { requireStaff } from "@/lib/server";
import type { AdminResource } from "@/lib/validation";
import { ADMIN_RESOURCES, getResource } from "@/services/admin";

type Props = { params: Promise<{ resource: string; id: string }>; searchParams: Promise<{ missionId?: string; locationId?: string }> };

export default async function AdminEditPage({ params, searchParams }: Props) {
  const { resource: raw, id: rawId } = await params;
  if (!(ADMIN_RESOURCES as string[]).includes(raw)) notFound();
  const resource = raw as AdminResource;
  const id = decodeURIComponent(rawId);
  const { t, user } = await requireStaff(`/admin/${resource}/${rawId}`);
  const config = ADMIN_CONFIG[resource];
  const isNew = id === "new";

  let record: Record<string, unknown>;
  if (isNew) {
    const scope = await searchParams;
    record = { ...config.defaults, ...(config.scope && scope[config.scope] ? { [config.scope]: scope[config.scope] } : {}) };
  } else {
    try {
      record = await getResource(resource, id);
    } catch (err) {
      if (err instanceof HttpError && err.status === 404) notFound();
      throw err;
    }
  }

  return (
    <div>
      <nav aria-label={t("nav.breadcrumb")} className="text-sm">
        <Link href={`/admin/${resource}`} className="text-gold-300 hover:underline">← {t(`admin.resource.${resource}`)}</Link>
      </nav>
      <h1 className="mt-2 break-all text-3xl font-semibold">{isNew ? t("admin.new") : id}</h1>
      <div className="mt-5">
        <ResourceEditor
          key={isNew ? "new" : `${id}:${String(record.updatedAt ?? "")}:${String(record.status ?? "")}`}
          resource={resource}
          recordId={isNew ? null : id}
          initial={toEditable(resource, record)}
          canDelete={user.role === "admin"}
          status={config.hasStatus ? String(record.status ?? "draft") : null}
        />
      </div>
    </div>
  );
}
