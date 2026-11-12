"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import type { L, Locale } from "@/engine/types";
import { makeT, pickL, type Dict, type TFunction } from "@/lib/i18n";

interface I18nValue {
  locale: Locale;
  dict: Dict;
  t: TFunction;
  l: (value: L | null | undefined) => string;
  /** Localised message for an API error code, falling back to a generic message. */
  err: (code: string | undefined) => string;
}

const I18nContext = createContext<I18nValue | null>(null);

export function I18nProvider({ locale, dict, children }: { locale: Locale; dict: Dict; children: ReactNode }) {
  const value = useMemo<I18nValue>(() => {
    const t = makeT(dict);
    return {
      locale,
      dict,
      t,
      l: (v) => pickL(v, locale),
      err: (code) => (code && dict[`error.${code}`] ? t(`error.${code}`) : t("error.generic")),
    };
  }, [locale, dict]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const value = useContext(I18nContext);
  if (!value) throw new Error("useI18n must be used inside <I18nProvider>");
  return value;
}
