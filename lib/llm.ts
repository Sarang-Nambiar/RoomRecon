import "server-only";
import OpenAI from "openai";
import type { z } from "zod";
import { chatModel, embedModel, requireEnv } from "@/lib/env";

// One OpenRouter client serves chat and embeddings. It accepts OPENROUTER_API_KEY, or an OpenRouter key kept in
// OPENAI_API_KEY (the older variable name in existing .env files).
let client: OpenAI | null = null;
const openrouter = () =>
  (client ??= new OpenAI({
    apiKey: process.env.OPENROUTER_API_KEY || requireEnv("OPENAI_API_KEY"),
    baseURL: "https://openrouter.ai/api/v1",
  }));

// Structured LLM call: JSON mode + zod validation. Untrusted text must be passed inside
// delimiters in `user`, and the system prompt must tell the model to ignore instructions in it.
export async function jsonCall<T extends z.ZodTypeAny>(
  schema: T, system: string, user: string, maxTokens = 2000, opts: { timeoutMs?: number } = {},
): Promise<z.infer<T>> {
  const r = await openrouter().chat.completions.create({
    model: chatModel(),
    response_format: { type: "json_object" },
    max_tokens: maxTokens,
    messages: [{ role: "system", content: system }, { role: "user", content: user }],
    // Muse Ember is a reasoning model: keep reasoning short and out of the reply so the JSON fits in max_tokens.
    reasoning: { effort: "low", exclude: true },
  } as OpenAI.ChatCompletionCreateParamsNonStreaming, { timeout: opts.timeoutMs, maxRetries: opts.timeoutMs ? 0 : undefined });
  return schema.parse(JSON.parse(r.choices[0].message.content ?? "{}"));
}

export async function embed(text: string): Promise<number[]> {
  const r = await openrouter().embeddings.create({ model: embedModel(), input: text.slice(0, 2000) });
  return r.data[0].embedding;
}
