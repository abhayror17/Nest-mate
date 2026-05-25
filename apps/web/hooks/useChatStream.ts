"use client";

import { useCallback, useRef, useState } from "react";
import type { ChatMessage } from "@nestmate/validators";

type UseChatStreamOptions = {
  city?: string;
  userType?: string;
  maxTurns?: number;
};

export function useChatStream(options: UseChatStreamOptions = {}) {
  const { city, userType, maxTurns = 10 } = options;
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingText, setStreamingText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const messagesRef = useRef(messages);
  messagesRef.current = messages;

  const sendMessage = useCallback(
    async (content: string) => {
      if (isStreaming) return;
      if (messagesRef.current.length >= maxTurns * 2) {
        setError(
          "I've reached the limit of our conversation. Let me show you some listings to browse instead!"
        );
        return;
      }

      const userMessage: ChatMessage = { role: "user", content };
      const prevMessages = messagesRef.current;
      setMessages((prev) => [...prev, userMessage]);
      setIsStreaming(true);
      setStreamingText("");
      setError(null);

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const res = await fetch("/api/ai/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: [...prevMessages, userMessage],
            city,
            userType,
          }),
          signal: controller.signal,
        });

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.error ?? "Chat request failed");
        }

        const reader = res.body?.getReader();
        if (!reader) throw new Error("No response body");

        const decoder = new TextDecoder();
        let buffer = "";
        let fullResponse = "";
        let streamError: string | null = null;

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";

          for (const line of lines) {
            if (line.startsWith("data: ")) {
              const data = line.slice(6).trim();
              if (data === "[DONE]") continue;
              try {
                const parsed = JSON.parse(data);
                if (parsed.error) {
                  streamError = parsed.error;
                  break;
                }
                if (parsed.text) {
                  fullResponse += parsed.text;
                  setStreamingText(fullResponse);
                }
              } catch {
                // Skip malformed JSON chunks
              }
            }
          }

          if (streamError) {
            throw new Error(streamError);
          }
        }

        if (fullResponse) {
          setMessages((prev) => [...prev, { role: "assistant", content: fullResponse }]);
        }
        setStreamingText("");
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(err instanceof Error ? err.message : "Chat failed");
      } finally {
        setIsStreaming(false);
        abortRef.current = null;
      }
    },
    [isStreaming, city, userType, maxTurns],
  );

  const clearMessages = useCallback(() => {
    setMessages([]);
    setStreamingText("");
    setError(null);
    abortRef.current?.abort();
  }, []);

  const stopStreaming = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  return {
    messages,
    streamingText,
    isStreaming,
    error,
    sendMessage,
    clearMessages,
    stopStreaming,
  };
}
