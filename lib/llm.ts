import "server-only";
import OpenAI from "openai";
import type { z } from "zod";
import { chatModel, embedModel, requireEnv } from "@/lib/env";

let client: OpenAI | null = null;
const openai = () => (client ??= new OpenAI({ apiKey: requireEnv("OPENAI_API_KEY") }));

// Structured LLM call: JSON mode + zod validation. Untrusted text must be passed inside
// delimiters in `user`, and the system prompt must tell the model to ignore instructions in it.
export async function jsonCall<T extends z.ZodTypeAny>(schema: T, system: string, user: string, maxTokens = 600): Promise<z.infer<T>> {
  const r = await openai().chat.completions.create({
    model: chatModel(),
    response_format: { type: "json_object" },
    max_tokens: maxTokens,
    messages: [{ role: "system", content: system }, { role: "user", content: user }],
  });
  return schema.parse(JSON.parse(r.choices[0].message.content ?? "{}"));
}

export async function embed(text: string): Promise<number[]> {
  const r = await openai().embeddings.create({ model: embedModel(), input: text.slice(0, 2000) });
  return r.data[0].embedding;
}
