/**
 * Claude API wrapper for NestMate AI features.
 *
 * @module @nestmate/ai
 * @packageDocumentation
 */

import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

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
  const stream = await anthropic.messages.create(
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
  const response = await anthropic.messages.create(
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

export { anthropic };
