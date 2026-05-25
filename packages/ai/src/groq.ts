/**
 * Groq SDK wrapper for fast intent parsing.
 */

import Groq from "groq-sdk";
import { INTENT_PROMPT } from "./prompts/intent.prompt";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

export interface AIIntent {
  listingType: string | null;
  genderPreference: string | null;
  city: string | null;
  locality: string | null;
  maxRent: number | null;
  minRent: number | null;
  amenities: string[];
  roomType: string | null;
  furnishing: string | null;
  nearLandmark: string | null;
}

/**
 * Parse a natural language search query into structured intent.
 *
 * @param userQuery  Raw user search string
 * @returns          Parsed intent object (all fields nullable except amenities)
 */
export async function parseIntent(userQuery: string): Promise<AIIntent> {
  const prompt = INTENT_PROMPT.replace("{QUERY}", userQuery);

  const response = await groq.chat.completions.create({
    model: "llama-3.1-8b-instant",
    messages: [{ role: "user", content: prompt }],
    temperature: 0,
    max_tokens: 512,
  });

  const text = response.choices[0]?.message?.content ?? "{}";
  try {
    return JSON.parse(text) as AIIntent;
  } catch {
    return {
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
  }
}

export { groq };
