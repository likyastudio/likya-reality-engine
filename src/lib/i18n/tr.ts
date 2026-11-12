import { STRINGS } from "./strings";

export const tr: Record<string, string> = Object.fromEntries(Object.entries(STRINGS).map(([key, value]) => [key, value[0]]));
