// Central env access. Never hard-code fallback keys; fail loudly instead.
export function requireEnv(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Missing environment variable: ${name}. See .env.example.`);
  return v;
}

// Non-secret defaults for model names only.
export const chatModel = () => process.env.OPENAI_CHAT_MODEL || "gpt-4o-mini";
export const embedModel = () => process.env.OPENAI_EMBED_MODEL || "text-embedding-3-small";
