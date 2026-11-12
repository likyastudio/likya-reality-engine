import Anthropic from "@anthropic-ai/sdk";
import { buildSystemPrompt } from "./guard";
import type { AIProvider, DialogueContext } from "./types";

export const DEFAULT_AI_MODEL = "claude-haiku-5-5";

/** Claude-backed dialogue. Only constructed when ANTHROPIC_API_KEY is configured. */
export function createAnthropicProvider(apiKey: string, model: string = DEFAULT_AI_MODEL): AIProvider {
  const client = new Anthropic({ apiKey, timeout: 12_000, maxRetries: 1 });
  return {
    name: "anthropic",
    async reply(ctx: DialogueContext): Promise<string> {
      const history = ctx.history.slice(-6).map((m) => ({
        role: m.speaker === "player" ? ("user" as const) : ("assistant" as const),
        content: m.body,
      }));
      // The Messages API expects the conversation to start with a user turn.
      while (history.length && history[0].role !== "user") history.shift();
      const response = await client.messages.create({
        model,
        max_tokens: 320,
        system: buildSystemPrompt(ctx),
        messages: [...history, { role: "user", content: ctx.message }],
      });
      return response.content
        .map((block) => (block.type === "text" ? block.text : ""))
        .join("")
        .trim();
    },
  };
}
