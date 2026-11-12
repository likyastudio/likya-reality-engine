import { foldText, splitTopics } from "./guard";
import type { AIProvider, DialogueContext } from "./types";

const HELP_WORDS = ["ipucu", "yardim", "ne yap", "nasil", "takildim", "bilmiyorum", "hint", "help", "what should", "what do i", "stuck", "clue", "how do"];
const GREETING_WORDS = ["merhaba", "selam", "gunaydin", "iyi gunler", "hello", "hi", "hey", "good morning"];

const GREETINGS = {
  tr: ["Dinliyorum.", "Buyur, sor."],
  en: ["I am listening.", "Go on, ask."],
};

/** Picks deterministically, so the same question in the same state gets the same line. */
function pick<T>(items: T[], seed: string): T {
  let sum = 0;
  for (let i = 0; i < seed.length; i++) sum = (sum + seed.charCodeAt(i) * (i + 1)) % 9973;
  return items[sum % items.length];
}

const hasWord = (text: string, word: string) =>
  word.includes(" ") ? text.includes(word) : new RegExp(`(^|[^\\p{L}])${word}`, "u").test(text);

/**
 * Offline dialogue: authored lines chosen by keyword and by what the player has found.
 * Always available, so the story never depends on an external AI service.
 */
export function scriptedReply(ctx: DialogueContext): string {
  const msg = foldText(ctx.message);
  const { unlocked, locked } = splitTopics(ctx);
  const matches = (keywords: { tr: string[]; en: string[] }) => [...keywords.tr, ...keywords.en].some((k) => hasWord(msg, foldText(k)));

  const open = unlocked.find((t) => matches(t.keywords));
  if (open) return open.answer[ctx.locale];

  if (locked.some((t) => matches(t.keywords))) return pick(ctx.character.deflections[ctx.locale], msg);

  if (HELP_WORDS.some((w) => msg.includes(w))) {
    return ctx.scene.hint ? ctx.scene.hint[ctx.locale] : pick(ctx.character.deflections[ctx.locale], msg);
  }

  const isGreeting = GREETING_WORDS.some((w) => new RegExp(`(^|[^\\p{L}])${w}($|[^\\p{L}])`, "u").test(msg));
  if (isGreeting) return pick(GREETINGS[ctx.locale], msg);

  return pick(ctx.character.deflections[ctx.locale], msg);
}

export const scriptedProvider: AIProvider = {
  name: "scripted",
  async reply(ctx) {
    return scriptedReply(ctx);
  },
};
