import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { StoryPlayer } from "@/components/StoryPlayer";
import { EmptyState } from "@/components/ui";
import { HttpError } from "@/lib/http";
import { requireViewer } from "@/lib/server";
import { getRun } from "@/services/missions";

type Props = { params: Promise<{ id: string }> };

export const metadata: Metadata = { robots: { index: false } };

export default async function PlayPage({ params }: Props) {
  const { id } = await params;
  const { user, t } = await requireViewer(`/missions/${id}`);
  let run;
  try {
    run = await getRun(user, id);
  } catch (err) {
    if (err instanceof HttpError && err.status === 404) notFound();
    if (err instanceof HttpError && err.code === "run_outdated") {
      return (
        <div className="wrap pt-16">
          <EmptyState title={t("play.outdatedTitle")} body={t("play.outdatedBody")} action={{ href: `/missions/${id}`, label: t("mission.open") }} />
        </div>
      );
    }
    throw err;
  }
  if (!run) redirect(`/missions/${id}`);
  return <StoryPlayer initial={run} />;
}
