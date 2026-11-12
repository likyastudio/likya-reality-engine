import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { requireStaff } from "@/lib/server";
import { ADMIN_RESOURCES } from "@/services/admin";

export const metadata: Metadata = { title: "Content Studio", robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const { t, user } = await requireStaff("/admin");
  return (
    <div className="wrap grid gap-6 pt-6 lg:grid-cols-[13rem_minmax(0,1fr)]">
      <nav aria-label={t("admin.nav")} className="no-print lg:sticky lg:top-20 lg:self-start">
        <p className="eyebrow">{t("admin.studio")}</p>
        <ul className="mt-3 flex gap-1 overflow-x-auto pb-2 text-sm lg:flex-col lg:overflow-visible">
          <li><Link href="/admin" className="block whitespace-nowrap rounded-lg px-3 py-2 hover:bg-white/5">{t("admin.dashboard")}</Link></li>
          {ADMIN_RESOURCES.map((r) => (
            <li key={r}>
              <Link href={`/admin/${r}`} className="block whitespace-nowrap rounded-lg px-3 py-2 hover:bg-white/5">{t(`admin.resource.${r}`)}</Link>
            </li>
          ))}
          {user.role === "admin" && (
            <li><Link href="/admin/users" className="block whitespace-nowrap rounded-lg px-3 py-2 hover:bg-white/5">{t("admin.users")}</Link></li>
          )}
        </ul>
      </nav>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
