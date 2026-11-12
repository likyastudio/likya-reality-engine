import { createAnthropicProvider } from "./anthropic";
import { clampReply, guardViolation } from "./guard";
import { scriptedProvider, scriptedReply } from "./scripted";
import type { AIProvider, DialogueContext, DialogueReply } from "./types";

let override: AIProvider | null = null;

/** Test seam: force a specific provider (pass null to restore environment-based selection). */
export function setAIProviderForTests(provider: AIProvider | null): void {
  override = provider;
}

/**
 * Selects the dialogue provider from the environment.
 *   AI_PROVIDER=scripted   → always the offline authored lines
 *   AI_PROVIDER=anthropic  → Claude (needs ANTHROPIC_API_KEY)
 *   unset                  → Claude when a key is present, otherwise scripted
 */
export function resolveProvider(): AIProvider {
  if (override) return override;
  const wanted = (process.env.AI_PROVIDER ?? "").toLowerCase();
  const key = process.env.ANTHROPIC_API_KEY;
  if (wanted === "scripted") return scriptedProvider;
  if ((wanted === "anthropic" || wanted === "") && key) return createAnthropicProvider(key, process.env.AI_MODEL || undefined);
  return scriptedProvider;
}

export function activeProviderName(): string {
  return resolveProvider().name;
}

/**
 * Produces a character reply. Any provider failure, timeout or guard violation
 * falls back to the scripted lines, so dialogue always works.
 */
export async function generateReply(ctx: DialogueContext): Promise<DialogueReply> {
  const provider = resolveProvider();
  if (provider.name === "scripted") return { text: scriptedReply(ctx), provider: "scripted" };
  try {
    const raw = await provider.reply(ctx);
    const violation = guardViolation(raw, ctx);
    if (violation) {
      console.warn(`[ai] reply from ${provider.name} discarded (${violation})`);
      return { text: scriptedReply(ctx), provider: "scripted-fallback" };
    }
    return { text: clampReply(raw), provider: provider.name };
  } catch (err) {
    console.warn(`[ai] ${provider.name} unavailable, using scripted reply:`, (err as Error).message);
    return { text: scriptedReply(ctx), provider: "scripted-fallback" };
  }
}

export type { AIProvider, DialogueContext, DialogueReply } from "./types";
