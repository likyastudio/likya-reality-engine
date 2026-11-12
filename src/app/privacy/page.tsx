import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/ui";
import { getViewer } from "@/lib/server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getViewer();
  return { title: t("privacy.title"), description: t("privacy.lead") };
}

export default async function PrivacyPage() {
  const { t } = await getViewer();
  const sections = ["collect", "location", "ai", "analytics", "rights"];
  return (
    <>
      <PageHeader eyebrow="LIKYA" title={t("privacy.title")} lead={t("privacy.lead")} />
      <div className="wrap mt-8 grid max-w-5xl gap-6 lg:grid-cols-2">
        <section className="card p-6 lg:col-span-2" aria-labelledby="safety-h">
          <span className="chip chip-on">{t("home.safetyChip")}</span>
          <h2 id="safety-h" className="mt-3 text-3xl font-semibold">{t("privacy.safetyTitle")}</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <li key={n}>{t(`safety.rule${n}`)}</li>
            ))}
          </ul>
        </section>
        {sections.map((s) => (
          <section key={s} className="card p-6" aria-labelledby={`p-${s}`}>
            <h2 id={`p-${s}`} className="text-2xl font-semibold">{t(`privacy.${s}Title`)}</h2>
            <p className="muted mt-2">{t(`privacy.${s}Body`)}</p>
          </section>
        ))}
        <section className="card p-6" aria-labelledby="p-fiction">
          <h2 id="p-fiction" className="text-2xl font-semibold">{t("privacy.fictionTitle")}</h2>
          <p className="muted mt-2">{t("privacy.fictionBody")}</p>
        </section>
        <p className="lg:col-span-2">
          <Link href="/settings" className="btn btn-ghost">{t("privacy.openSettings")}</Link>
        </p>
      </div>
    </>
  );
}
