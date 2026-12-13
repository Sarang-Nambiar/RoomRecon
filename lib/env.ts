// Central env access. Never hard-code fallback keys; fail loudly instead.
export function requireEnv(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Missing environment variable: ${name}. See .env.example.`);
  return v;
}

// Non-secret defaults for model names only.
// Chat and embeddings both run through OpenRouter.
export const chatModel = () => process.env.OPENROUTER_CHAT_MODEL || "meta/muse-ember-1.1:free";
// Same model the listing vectors were built with, addressed through OpenRouter's "provider/model" naming.
export const embedModel = () => {
  const m = process.env.OPENAI_EMBED_MODEL || "text-embedding-3-small";
  return m.includes("/") ? m : `openai/${m}`;
};
