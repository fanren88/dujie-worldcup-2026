import { createOpenAICompatible } from "@ai-sdk/openai-compatible";

export type AiConfiguration = {
  configured: boolean;
  provider: string;
  model: string | null;
  baseUrl: string | null;
};

export function getAiConfiguration(): AiConfiguration {
  return {
    configured: Boolean(
      process.env.AI_API_KEY &&
        process.env.AI_BASE_URL &&
        process.env.AI_MODEL,
    ),
    provider: process.env.AI_PROVIDER || "openai-compatible",
    model: process.env.AI_MODEL || null,
    baseUrl: process.env.AI_BASE_URL || null,
  };
}

export function getLanguageModel() {
  const apiKey = process.env.AI_API_KEY;
  const baseURL = process.env.AI_BASE_URL;
  const model = process.env.AI_MODEL;
  if (!apiKey || !baseURL || !model) {
    throw new Error(
      "AI is not configured. Set AI_API_KEY, AI_BASE_URL and AI_MODEL.",
    );
  }

  const provider = createOpenAICompatible({
    name: process.env.AI_PROVIDER || "worldcup-ai",
    apiKey,
    baseURL: baseURL.replace(/\/+$/, ""),
    includeUsage: true,
  });
  return provider.chatModel(model);
}
