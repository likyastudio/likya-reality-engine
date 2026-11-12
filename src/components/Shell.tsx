"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { api } from "@/lib/client";
import { useI18n } from "./I18nProvider";

const ICONS: Record<string, string> = {
  home: "M3 11.5 12 4l9 7.5M5.5 10v9.5h13V10",
  map: "M9 4 3.5 6v14L9 18l6 2 5.5-2V4L15 6 9 4Zm0 0v14m6-12v14",
  missions: "M12 3.5 14.6 9l6 .8-4.4 4.2 1.1 6L12 17.2 6.7 20l1.1-6L3.4 9.8l6-.8L12 3.5Z",
  journal: "M6 3.5h11a1.5 1.5 0 0 1 1.5 1.5v15.5H7.5A1.5 1.5 0 0 1 6 19V3.5Zm0 15.5a1.5 1.5 0 0 1 1.5-1.5h11M9.5 8h6M9.5 11.5h6",
  profile: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7.5 8.5a7.5 7.5 0 0 1 15 0",
};

function Icon({ name }: { name: string }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICONS[name]} />
    </svg>
  );
}

const TABS = [
  { href: "/", key: "home" },
  { href: "/map", key: "map" },
  { href: "/missions", key: "missions" },
  { href: "/journal", key: "journal" },
  { href: "/profile", key: "profile" },
];

function isActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  if (href === "/missions") return pathname.startsWith("/missions") || pathname.startsWith("/play");
  if (href === "/map") return pathname.startsWith("/map") || pathname.startsWith("/locations");
  return pathname.startsWith(href);
}

export function DesktopNav({ isStaff }: { isStaff: boolean }) {
  const pathname = usePathname();
  const { t } = useI18n();
  const items = [...TABS.slice(1), { href: "/characters", key: "characters" }, ...(isStaff ? [{ href: "/admin", key: "admin" }] : [])];
  return (
    <nav aria-label={t("nav.main")} className="hidden items-center gap-1 md:flex">
      {items.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${active ? "bg-white/8 text-gold-300" : "text-[var(--ink-soft)] hover:text-[var(--ink)]"}`}
          >
            {t(`nav.${item.key}`)}
          </Link>
        );
      })}
    </nav>
  );
}

export function BottomNav() {
  const pathname = usePathname();
  const { t } = useI18n();
  if (pathname.startsWith("/admin")) return null;
  return (
    <nav
      aria-label={t("nav.main")}
      className="no-print fixed inset-x-0 bottom-0 z-50 border-t border-[var(--line)] bg-navy-900/92 pb-[env(safe-area-inset-bottom)] backdrop-blur-lg md:hidden"
    >
      <ul className="mx-auto grid max-w-md grid-cols-5">
        {TABS.map((tab) => {
          const active = isActive(pathname, tab.href);
          return (
            <li key={tab.href}>
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-14 flex-col items-center justify-center gap-0.5 text-[0.68rem] font-medium ${active ? "text-gold-300" : "text-[var(--ink-soft)]"}`}
              >
                <Icon name={tab.key} />
                <span>{t(`nav.${tab.key}`)}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function LanguageToggle() {
  const { locale, t } = useI18n();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const next = locale === "tr" ? "en" : "tr";
  return (
    <button
      type="button"
      className="chip chip-gold min-h-9 cursor-pointer uppercase"
      disabled={pending}
      aria-label={t("settings.switchLanguage")}
      onClick={() =>
        startTransition(async () => {
          try {
            await api("/api/preferences", { body: { locale: next } });
          } catch {
            // Offline: fall back to setting the cookie locally so the choice still sticks.
            document.cookie = `likya_locale=${next}; Path=/; SameSite=Lax; Max-Age=31536000`;
          }
          router.refresh();
        })
      }
    >
      {next}
    </button>
  );
}

/** Registers the service worker (production only) and shows a banner while the device is offline. */
export function ConnectionStatus() {
  const { t } = useI18n();
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    const update = () => setOffline(!navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);

  if (!offline) return null;
  return (
    <div role="status" className="no-print border-b border-ember-400/50 bg-ember-400/15 px-4 py-2 text-center text-sm">
      {t("offline.banner")}
    </div>
  );
}
