import { STRINGS } from "./strings";

export const en: Record<string, string> = Object.fromEntries(Object.entries(STRINGS).map(([key, value]) => [key, value[1]]));
