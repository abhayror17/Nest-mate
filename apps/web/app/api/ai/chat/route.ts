import { NextRequest } from "next/server";
import { chatRequestSchema } from "@nestmate/validators";
import { chatStream, CHAT_SYSTEM_PROMPT } from "@nestmate/ai";
import { checkRateLimit, getClientKey } from "@/lib/rateLimit";

export const runtime = "edge";

export async function POST(request: NextRequest) {
  try {
    // Rate limit: max 10 requests / min per client
    const clientKey = getClientKey(request);
    const rateLimit = await checkRateLimit(`chat:${clientKey}`);
    if (!rateLimit.allowed) {
      return new Response(
        JSON.stringify({ error: rateLimit.message }),
        { status: rateLimit.status, headers: { "Content-Type": "application/json" } },
      );
    }

    const body = await request.json();
    const parsed = chatRequestSchema.safeParse(body);

    if (!parsed.success) {
      return new Response(
        JSON.stringify({ error: "Invalid request", details: parsed.error.flatten() }),
        { status: 400, headers: { "Content-Type": "application/json" } },
      );
    }

    const { messages, city, userType } = parsed.data;

    // Build system prompt with context
    const systemPrompt = CHAT_SYSTEM_PROMPT
      .replace("{CITY}", city ?? "your area")
      .replace("{USER_TYPE}", userType ?? "student or professional");

    // Create streaming response
    const stream = chatStream(messages, systemPrompt);
    const encoder = new TextEncoder();

    const readable = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of stream) {
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ text: chunk })}\n\n`));
          }
          controller.enqueue(encoder.encode("data: [DONE]\n\n"));
          controller.close();
        } catch (_error) {
          const errMsg = _error instanceof Error ? _error.message : "Stream error";
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ error: errMsg })}\n\n`));
          controller.close();
        }
      },
    });

    return new Response(readable, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch {
    return new Response(
      JSON.stringify({ error: "Chat request failed" }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }
}
