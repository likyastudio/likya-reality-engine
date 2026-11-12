import type { Metadata } from "next";
import Link from "next/link";
import { SettingsPanel } from "@/components/SettingsPanel";
import { PageHeader } from "@/components/ui";
import { toPublicUser } from "@/lib/auth";
import { getViewer } from "@/lib/server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getViewer();
  return { title: t("nav.settings"), robots: { index: false } };
}

export default async function SettingsPage() {
  const { t, user, prefs } = await getViewer();
  return (
    <>
      <PageHeader eyebrow="LIKYA" title={t("nav.settings")} lead={t("settings.lead")} />
      <div className="wrap mt-8 max-w-3xl">
        <SettingsPanel user={user ? toPublicUser(user) : null} prefs={prefs} />
        {!user && (
          <p className="muted mt-6 text-sm">
            {t("settings.noAccount")} <Link href="/login?next=/settings" className="text-gold-300 underline">{t("auth.signIn")}</Link>
          </p>
        )}
      </div>
    </>
  );
}
