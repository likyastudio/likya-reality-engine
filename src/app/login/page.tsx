import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/AuthForms";
import { safeNext } from "@/lib/nav";
import { PageHeader } from "@/components/ui";
import { getViewer } from "@/lib/server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getViewer();
  return { title: t("auth.signIn"), robots: { index: false } };
}

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { t, user } = await getViewer();
  const { next } = await searchParams;
  if (user) redirect(safeNext(next));
  return (
    <>
      <PageHeader eyebrow="LIKYA" title={t("auth.signInTitle")} lead={t("auth.signInLead")} />
      <div className="wrap mt-8">
        <AuthForm mode="login" next={next} />
      </div>
    </>
  );
}
