/**
 * Embedding generation for listing summaries.
 * Wraps OpenAI text-embedding-3-small API.
 */

import OpenAI from "openai";

/** OpenAI client (injected to enable testability) */
let openaiClient: OpenAI | null = null;

function getClient(): OpenAI {
  if (!openaiClient)
    openaiClient = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  return openaiClient;
}

/**
 * Generate text embedding vector (1536 dims for text-embedding-3-small).
 *
 * @param text  Combined listing text (title + description + amenities)
 * @returns     1536-dim float array
 */
export async function generateEmbedding(text: string): Promise<number[]> {
  const openai = getClient();
  const response = await openai.embeddings.create({
    model: "text-embedding-3-small",
    input: text,
  });
  const embedding = response.data[0]?.embedding;
  if (!embedding) throw new Error("No embedding returned from OpenAI");
  return embedding;
}

/**
 * Build the combined text used for embedding a listing.
 */
export function buildEmbeddingText(params: {
  title: string;
  description: string | null;
  locality: string;
  city: string;
  amenities: string[];
  listingType: string;
}): string {
  return [
    params.title,
    params.description ?? "",
    params.locality,
    params.city,
    params.listingType,
    ...params.amenities,
  ].join(" ");
}

// Allow injecting a custom client (for testing / alternative provider)
export function setOpenAIClient(client: OpenAI): void {
  openaiClient = client;
}
