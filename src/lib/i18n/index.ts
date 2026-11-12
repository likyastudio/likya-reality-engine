import type { L, Locale } from "@/engine/types";
import { en } from "./en";
import { tr } from "./tr";

export type Dict = Record<string, string>;
export type TFunction = (key: string, vars?: Record<string, string | number>) => string;

export const dictionaries: Record<Locale, Dict> = { tr, en };
export const LOCALES: Locale[] = ["tr", "en"];

/** Builds a translator. Missing keys fall back to Turkish (the primary language), then to the key itself. */
export function makeT(dict: Dict): TFunction {
  return (key, vars) => {
    let text = dict[key] ?? tr[key] ?? key;
    if (vars) for (const [name, value] of Object.entries(vars)) text = text.replaceAll(`{${name}}`, String(value));
    return text;
  };
}

/** Like `t`, but returns `fallbackKey`'s text when `key` has no entry (used for error codes). */
export function tOr(t: TFunction, dict: Dict, key: string, fallbackKey: string): string {
  return dict[key] ?? tr[key] ? t(key) : t(fallbackKey);
}

export const pickL = (value: L | null | undefined, locale: Locale): string => (value ? value[locale] || value.tr || value.en : "");
