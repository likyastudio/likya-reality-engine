import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import Link from "next/link";
import type { ReactNode } from "react";
import { I18nProvider } from "@/components/I18nProvider";
import { BottomNav, ConnectionStatus, DesktopNav, LanguageToggle } from "@/components/Shell";
import { ToastProvider } from "@/components/Toaster";
import { getViewer } from "@/lib/server";
import "./globals.css";

const display = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin", "latin-ext"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

const body = Manrope({ variable: "--font-manrope", subsets: ["latin", "latin-ext"], display: "swap" });

const APP_URL = process.env.APP_URL || "http://localhost:3000";

export async function generateMetadata(): Promise<Metadata> {
  const { t, locale } = await getViewer();
  return {
    metadataBase: new URL(APP_URL),
    title: { default: t("meta.title"), template: `%s · LIKYA` },
    description: t("meta.description"),
    applicationName: "LIKYA: Reality Engine",
    manifest: "/manifest.webmanifest",
    appleWebApp: { capable: true, title: "LIKYA", statusBarStyle: "black-translucent" },
    openGraph: {
      type: "website",
      siteName: "LIKYA: Reality Engine",
      title: t("meta.title"),
      description: t("meta.description"),
      locale: locale === "tr" ? "tr_TR" : "en_GB",
    },
    twitter: { card: "summary_large_image", title: t("meta.title"), description: t("meta.description") },
    formatDetection: { telephone: false },
  };
}

export const viewport: Viewport = {
  themeColor: "#081425",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const { user, locale, prefs, dict, t } = await getViewer();
  const isStaff = user?.role === "admin" || user?.role === "editor";

  return (
    <html
      lang={locale}
      data-contrast={prefs.highContrast ? "high" : "normal"}
      data-motion={prefs.reducedMotion ? "reduced" : "full"}
      data-scale={prefs.textScale ?? "normal"}
      className={`${display.variable} ${body.variable}`}
    >
      <body className="flex min-h-dvh flex-col">
        <I18nProvider locale={locale} dict={dict}>
          <ToastProvider>
            <a href="#main" className="skip-link">
              {t("nav.skip")}
            </a>
            <ConnectionStatus />
            <header className="no-print sticky top-0 z-40 border-b border-[var(--line)] bg-navy-900/80 backdrop-blur-lg">
              <div className="wrap flex h-16 items-center justify-between gap-3">
                <Link href="/" className="flex items-baseline gap-2" aria-label={t("nav.homeAria")}>
                  <span className="font-display text-2xl font-bold tracking-[0.2em] text-gold-300">LIKYA</span>
                  <span lang="en" className="hidden text-[0.62rem] uppercase tracking-[0.28em] text-turq-300 sm:inline">Reality Engine · Antalya</span>
                </Link>
                <DesktopNav isStaff={isStaff} />
                <div className="flex items-center gap-2">
                  <LanguageToggle />
                  {user ? (
                    <Link href="/profile" className="chip min-h-9 max-w-[9.5rem] truncate" title={user.displayName}>
                      {user.displayName}
                    </Link>
                  ) : (
                    <Link href="/login" className="btn btn-ghost !min-h-9 !px-3.5 !py-1.5 text-sm">
                      {t("auth.signIn")}
                    </Link>
                  )}
                </div>
              </div>
            </header>
            <main id="main" className="flex-1 pb-24 md:pb-12">
              {children}
            </main>
            <footer className="no-print border-t border-[var(--line)] pb-24 pt-6 text-sm md:pb-8">
              <div className="wrap flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="muted">{t("footer.fiction")}</p>
                <nav aria-label={t("footer.nav")} className="flex flex-wrap gap-x-5 gap-y-1">
                  <Link href="/characters" className="hover:text-gold-300">{t("nav.characters")}</Link>
                  <Link href="/settings" className="hover:text-gold-300">{t("nav.settings")}</Link>
                  <Link href="/privacy" className="hover:text-gold-300">{t("nav.privacy")}</Link>
                  {isStaff && <Link href="/admin" className="hover:text-gold-300">{t("nav.admin")}</Link>}
                </nav>
              </div>
            </footer>
            <BottomNav />
          </ToastProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
