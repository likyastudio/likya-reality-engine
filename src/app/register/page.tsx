import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/AuthForms";
import { safeNext } from "@/lib/nav";
import { PageHeader } from "@/components/ui";
import { getViewer } from "@/lib/server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getViewer();
  return { title: t("auth.createAccount"), robots: { index: false } };
}

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { t, user } = await getViewer();
  const { next } = await searchParams;
  if (user && !user.isGuest) redirect(safeNext(next));
  if (user?.isGuest) redirect("/settings#account");
  return (
    <>
      <PageHeader eyebrow="LIKYA" title={t("auth.registerTitle")} lead={t("auth.registerLead")} />
      <div className="wrap mt-8">
        <AuthForm mode="register" next={next} />
      </div>
    </>
  );
}
