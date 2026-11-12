import Link from "next/link";
import { notFound } from "next/navigation";
import { ADMIN_CONFIG } from "@/lib/admin-fields";
import { requireStaff } from "@/lib/server";
import { ADMIN_RESOURCES, listResource } from "@/services/admin";
import type { AdminResource } from "@/lib/validation";

type Props = { params: Promise<{ resource: string }>; searchParams: Promise<{ missionId?: string; locationId?: string }> };

export default async function AdminListPage({ params, searchParams }: Props) {
  const { resource: raw } = await params;
  if (!(ADMIN_RESOURCES as string[]).includes(raw)) notFound();
  const resource = raw as AdminResource;
  const { t, l } = await requireStaff(`/admin/${resource}`);
  const filter = await searchParams;
  const config = ADMIN_CONFIG[resource];
  const records = await listResource(resource, filter);
  const scopeValue = config.scope ? filter[config.scope] : undefined;
  const title = (r: Record<string, unknown>) => {
    const v = r[config.titleField];
    return typeof v === "string" ? v : l(v as { tr: string; en: string });
  };

  return (
    <div>
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-4xl font-semibold">{t(`admin.resource.${resource}`)}</h1>
          <p className="muted mt-1 text-sm">
            {t("admin.count", { n: records.length })}
            {scopeValue && <> · {config.scope}: <strong>{scopeValue}</strong> · <Link href={`/admin/${resource}`} className="text-gold-300 underline">{t("admin.clearFilter")}</Link></>}
          </p>
        </div>
        <Link href={`/admin/${resource}/new${scopeValue ? `?${config.scope}=${encodeURIComponent(scopeValue)}` : ""}`} className="btn btn-gold" data-testid="admin-new">{t("admin.new")}</Link>
      </header>

      {records.length === 0 ? (
        <p className="card mt-6 p-8 text-center muted">{t("admin.empty")}</p>
      ) : (
        <div className="card mt-6 overflow-x-auto">
          <table className="w-full min-w-[520px] text-left text-sm">
            <caption className="sr-only">{t(`admin.resource.${resource}`)}</caption>
            <thead className="muted border-b border-[var(--line)] text-xs uppercase tracking-wider">
              <tr>
                <th scope="col" className="px-4 py-3">ID</th>
                <th scope="col" className="px-4 py-3">{config.titleField}</th>
                {config.hasStatus && <th scope="col" className="px-4 py-3">status</th>}
              </tr>
            </thead>
            <tbody>
              {records.map((r) => (
                <tr key={r._id} className="border-b border-[var(--line)] last:border-0" data-testid="admin-row">
                  <th scope="row" className="px-4 py-3 font-mono text-xs font-normal">
                    <Link href={`/admin/${resource}/${encodeURIComponent(r._id)}`} className="text-gold-300 underline">{r._id}</Link>
                  </th>
                  <td className="max-w-md truncate px-4 py-3">{title(r)}</td>
                  {config.hasStatus && (
                    <td className="px-4 py-3"><span className={`chip ${r.status === "published" ? "chip-on" : ""}`}>{r.status}</span></td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
