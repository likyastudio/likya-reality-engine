import type { CharacterTopic } from "@/db/schema";
import type { L, Locale } from "@/engine/types";

/**
 * Everything a dialogue provider is allowed to know. It is assembled from canonical
 * mission state on the server; a provider can never change that state.
 */
export interface DialogueContext {
  locale: Locale;
  character: {
    id: string;
    name: string;
    persona: string;
    voice: L;
    boundaries: L;
    topics: CharacterTopic[];
    deflections: { tr: string[]; en: string[] };
  };
  mission: { id: string; title: L; premise: L };
  scene: { title: L; body: L; hint?: L };
  heldEvidence: { id: string; name: L; description: L }[];
  history: { speaker: "player" | "character"; body: string }[];
  message: string;
}

export interface AIProvider {
  readonly name: string;
  reply(ctx: DialogueContext): Promise<string>;
}

export interface DialogueReply {
  text: string;
  /** Which provider produced the final text: "anthropic", "scripted", or "scripted-fallback". */
  provider: string;
}
