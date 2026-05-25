"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { MessageCircle, X, Send, Sparkles, ChevronDown } from "lucide-react";
import { useGeoLocation, useChatStream } from "@/hooks";
import { cn } from "@/lib/utils";

const SUGGESTIONS = [
  "Find PGs under \u20B910000",
  "Girls hostel near Koramangala",
  "Single room for working professional",
  "What should I check before renting?",
];

export function NestMateChat() {
  const [isOpen, setIsOpen] = useState(false);
  const { detectedCity } = useGeoLocation();
  const { messages, streamingText, isStreaming, error, sendMessage, clearMessages, stopStreaming } =
    useChatStream({
      city: detectedCity?.city,
      userType: "tenant",
      maxTurns: 10,
    });

  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: isStreaming ? "instant" : "smooth" });
  }, [messages, streamingText, isStreaming]);

  // Focus input when chat opens
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [isOpen]);

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (!input.trim() || isStreaming) return;
      sendMessage(input.trim());
      setInput("");
    },
    [input, isStreaming, sendMessage],
  );

  const handleSuggestion = useCallback(
    (suggestion: string) => {
      sendMessage(suggestion);
    },
    [sendMessage],
  );

  return (
    <>
      {/* Chat toggle button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full text-white shadow-soft transition-all hover:scale-105",
          isOpen ? "bg-secondary" : "bg-primary",
        )}
        aria-label={isOpen ? "Close chat" : "Open NestMate AI chat"}
      >
        {isOpen ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
      </button>

      {/* Chat panel */}
      {isOpen ? (
        <div className="fixed bottom-24 right-6 z-50 flex w-[380px] max-w-[calc(100vw-2rem)] flex-col rounded-[20px] border border-line bg-white shadow-soft">
          {/* Header */}
          <div className="flex items-center justify-between rounded-t-[20px] bg-primary px-5 py-4 text-white">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
              <span className="font-bold">NestMate AI</span>
            </div>
            <button
              type="button"
              onClick={clearMessages}
              className="text-sm text-white/70 hover:text-white"
              aria-label="Clear chat"
            >
              Clear
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4" style={{ maxHeight: "400px" }}>
            {detectedCity ? (
              <p className="text-center text-xs font-semibold text-secondary/50">
                Showing results for {detectedCity.city}
              </p>
            ) : null}

            {messages.length === 0 && !isStreaming ? (
              <div className="space-y-3 pt-4">
                <p className="text-center text-sm font-semibold text-secondary/60">
                  Hi! I&apos;m NestMate AI. Ask me anything about finding a place to stay!
                </p>
                <div className="grid grid-cols-1 gap-2">
                  {SUGGESTIONS.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => handleSuggestion(suggestion)}
                      className="rounded-xl border border-line bg-surface px-4 py-2.5 text-left text-sm font-semibold text-secondary transition hover:border-primary/30 hover:bg-primary/5"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {messages.map((msg, i) => (
              <div
                key={i}
                className={cn(
                  "max-w-[85%] rounded-2xl px-4 py-3 text-sm",
                  msg.role === "user"
                    ? "ml-auto bg-primary text-white"
                    : "mr-auto bg-surface text-secondary",
                )}
              >
                {msg.content}
              </div>
            ))}

            {/* Streaming message */}
            {isStreaming && streamingText ? (
              <div className="mr-auto max-w-[85%] rounded-2xl bg-surface px-4 py-3 text-sm text-secondary">
                {streamingText}
                <span className="ml-0.5 inline-block animate-pulse opacity-75">|</span>
              </div>
            ) : null}

            {/* Streaming indicator (no text yet) */}
            {isStreaming && !streamingText ? (
              <div className="mr-auto max-w-[85%] rounded-2xl bg-surface px-4 py-3 text-sm text-secondary/50">
                <span className="inline-flex gap-1">
                  <span className="h-2 w-2 animate-bounce rounded-full bg-primary/40" style={{ animationDelay: "0ms" }} />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-primary/40" style={{ animationDelay: "150ms" }} />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-primary/40" style={{ animationDelay: "300ms" }} />
                </span>
              </div>
            ) : null}

            {/* Error */}
            {error ? (
              <div className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            ) : null}

            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <form onSubmit={handleSubmit} className="flex items-center gap-2 border-t border-line px-4 py-3">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about rentals..."
              className="min-w-0 flex-1 rounded-xl bg-surface px-4 py-2.5 text-sm font-semibold text-secondary outline-none placeholder:text-secondary/45"
              maxLength={500}
              disabled={isStreaming}
            />
            {isStreaming ? (
              <button
                type="button"
                onClick={stopStreaming}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-500 text-white hover:bg-red-600"
                aria-label="Stop streaming"
              >
                <X className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={!input.trim()}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-white transition hover:bg-[#e85f2d] disabled:opacity-50"
                aria-label="Send message"
              >
                <Send className="h-4 w-4" />
              </button>
            )}
          </form>

          {/* Turn counter */}
          {messages.length > 0 ? (
            <div className="flex items-center justify-center gap-1 border-t border-line px-4 py-2 text-xs text-secondary/40">
              <ChevronDown className="h-3 w-3" />
              <span>{Math.ceil(messages.length / 2)} / 10 turns used</span>
            </div>
          ) : null}
        </div>
      ) : null}
    </>
  );
}
