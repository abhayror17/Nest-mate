/**
 * Claude API wrapper for NestMate AI features.
 *
 * Claude client is lazy-initialized to prevent build-time crashes when
 * ANTHROPIC_API_KEY is not yet set in the environment.
 *
 * @module @nestmate/ai
 * @packageDocumentation
 */

import Anthropic from "@anthropic-ai/sdk";

let anthropicClient: Anthropic | null = null;

function getAnthropicClient(): Anthropic {
  if (!anthropicClient) {
    anthropicClient = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY,
    });
  }
  return anthropicClient;
}

/** Supported Claude models */
export type ClaudeModel = "claude-sonnet-4-20250514";

type MessageParam = Anthropic.MessageParam;

/**
 * Stream a chat completion from Claude.
 *
 * @param messages  Array of chat messages  [{role, content}]
 * @param system    System prompt
 * @param model     Claude model identifier
 * @returns         Async iterator of text chunks
 */
export async function* chatStream(
  messages: Array<{ role: "user" | "assistant"; content: string }>,
  system: string,
  model: ClaudeModel = "claude-sonnet-4-20250514"
): AsyncIterable<string> {
  const stream = await getAnthropicClient().messages.create(
    {
      model,
      max_tokens: 1024,
      system,
      messages: messages as MessageParam[],
      stream: true,
    } as Anthropic.MessageCreateParamsStreaming
  );

  for await (const event of stream) {
    if (event.type === "content_block_delta" && event.delta && "text" in event.delta) {
      yield event.delta.text;
    }
  }
}

/**
 * Invoke Claude synchronously (for summarizer, intent parsing via Groq instead).
 *
 * @param system    System prompt
 * @param userMsg   User message content
 * @param model     Claude model identifier
 * @returns         Claude text response
 */
export async function complete(
  system: string,
  userMsg: string,
  model: ClaudeModel = "claude-sonnet-4-20250514"
): Promise<string> {
  const response = await getAnthropicClient().messages.create(
    {
      model,
      max_tokens: 1024,
      system,
      messages: [{ role: "user" as const, content: userMsg }] as MessageParam[],
    } as Anthropic.MessageCreateParamsNonStreaming
  );
  const block = response.content[0];
  return block && "text" in block ? block.text : "";
}
