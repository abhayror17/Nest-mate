/**
 * Groq SDK wrapper for fast intent parsing.
 *
 * Groq client is lazy-initialized to prevent build-time crashes when
 * GROQ_API_KEY is not yet set in the environment.
 */

import Groq from "groq-sdk";
import { aiIntentSchema } from "@nestmate/validators";
import type { AIIntentInput } from "@nestmate/validators";
import { INTENT_PROMPT } from "./prompts/intent.prompt";

let groqClient: Groq | null = null;

function getGroqClient(): Groq {
  if (!groqClient) {
    groqClient = new Groq({
      apiKey: process.env.GROQ_API_KEY,
    });
  }
  return groqClient;
}

/** Re-export the validated intent type for consumers */
export type AIIntent = AIIntentInput;

const DEFAULT_INTENT: AIIntent = {
  listingType: null,
  genderPreference: null,
  city: null,
  locality: null,
  maxRent: null,
  minRent: null,
  amenities: [],
  roomType: null,
  furnishing: null,
  nearLandmark: null,
};

/**
 * Parse a natural language search query into structured intent.
 *
 * @param userQuery  Raw user search string
 * @returns          Parsed intent object validated against aiIntentSchema
 */
export async function parseIntent(userQuery: string): Promise<AIIntent> {
  const prompt = INTENT_PROMPT.replace("{QUERY}", userQuery);

  const response = await getGroqClient().chat.completions.create({
    model: "llama-3.1-8b-instant",
    messages: [{ role: "user", content: prompt }],
    temperature: 0,
    max_tokens: 512,
  });

  const text = response.choices[0]?.message?.content ?? "{}";
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return DEFAULT_INTENT;
  }

  const validated = aiIntentSchema.safeParse(parsed);
  if (!validated.success) {
    return DEFAULT_INTENT;
  }
  return validated.data;
}
