import type { Metadata } from "next";
import { QrCheckIn } from "@/components/QrCheckIn";
import { EmptyState } from "@/components/ui";
import { getViewer } from "@/lib/server";
import { findLocationByQr } from "@/services/world";

export const metadata: Metadata = { robots: { index: false } };

export default async function QrPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const { t, l, user } = await getViewer();
  const location = await findLocationByQr(decodeURIComponent(token));

  if (!location) {
    return (
      <div className="wrap pt-16">
        <EmptyState title={t("qr.invalidTitle")} body={t("qr.invalidBody")} action={{ href: "/map", label: t("home.explore") }} />
      </div>
    );
  }

  return (
    <div className="wrap pt-12">
      <div className="card mx-auto max-w-lg p-7 text-center">
        <p className="eyebrow">{t("qr.eyebrow")}</p>
        <h1 className="mt-2 text-4xl font-semibold">{l(location.name)}</h1>
        {location.closureNote ? (
          <p role="alert" className="mt-4 text-[#ffc5b5]">{l(location.closureNote)}</p>
        ) : (
          <>
            <p className="muted mt-3">{t("qr.lead")}</p>
            <p className="mt-3 rounded-xl border border-turq-500/40 bg-turq-500/5 p-3 text-left text-sm">{l(location.safetyNotes)}</p>
            <div className="mt-5">
              <QrCheckIn token={token} locationId={location.id} signedIn={!!user} />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
