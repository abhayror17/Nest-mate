/**
 * AI Search Orchestrator.
 * Coordinates intent parsing → semantic search → geo filter → re-ranking.
 */

import { parseIntent } from "./groq";
import { complete } from "./claude";
import { SUMMARIZE_PROMPT } from "./prompts/summarize.prompt";

export interface SearchResult {
  items: any[];
  aiExplanation: string;
  parsedIntent: Record<string, any>;
}

/**
 * Run an AI-powered search and receive re-ranked results.

 * This function is called server-side (Next.js API route or Edge Function).
 * It delegates actual DB queries to the Supabase client.
 *
 * @param supabase          Supabase admin client
 * @param userQuery         Raw user query string
 * @returns                 SearchResult with listing data + AI explanation
 * @deprecated              Will be moved to Next.js API route in Phase 3
 */
export async function aiSearch(
  _supabase: any,
  userQuery: string
): Promise<SearchResult> {
  // 1. Parse intent via Groq
  const intent = await parseIntent(userQuery);

  // 2. (DB call would happen here after RPC function wired up)
  // const { data } = await supabase.rpc("ai_search", { ...intent });

  // 3. Claude adds explanation
  const aiExplanation = await complete(
    "You are a friendly rental assistant for India.",
    `The user searched: "${userQuery}". Provide a 1-sentence helpful AI summary of what these results represent.`
  );

  return {
    items: [],
    aiExplanation,
    parsedIntent: intent,
  };
}

export { complete };
