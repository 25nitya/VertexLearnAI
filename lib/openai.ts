import OpenAI from "openai";

export function getOpenAI() {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;
  return new OpenAI({ apiKey });
}

export function getOpenAIModel() {
  return process.env.OPENAI_MODEL || "gpt-4o-mini";
}

export const AI_UNAVAILABLE_MESSAGE =
  "AI features are unavailable because OPENAI_API_KEY is not configured. Add your key to .env and restart the server.";
