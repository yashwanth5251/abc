"use client";

import { Bot, Loader2, MessageSquare, Send, Sparkles, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type PackingSuggestion = {
  productName: string;
  productDimensions: string;
  unitsPerBox: number;
  boxLengthIn: number;
  boxWidthIn: number;
  boxHeightIn: number;
  boxWeightLbs: number;
  unitWeightLbs: number;
  layout: string;
  confidence: "high" | "medium" | "low";
  notes: string[];
};

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  suggestion?: PackingSuggestion | null;
};

const STARTER_MESSAGE: ChatMessage = {
  id: "welcome",
  role: "assistant",
  content:
    "Hi! I'm your packing advisor. Paste a product link or describe the item with size.\n\nExample: 20 oz tumbler, product size 6.6\" H x 3.5\" W",
  suggestion: null
};

function SuggestionCard({ suggestion }: { suggestion: PackingSuggestion }) {
  return (
    <div className="mt-3 space-y-2 rounded-xl border border-primary/20 bg-primary/5 p-3 text-xs">
      <div className="flex items-center justify-between gap-2">
        <span className="font-semibold text-foreground">{suggestion.productName}</span>
        <Badge variant="secondary" className="text-[10px]">
          {suggestion.confidence} confidence
        </Badge>
      </div>
      <div className="grid grid-cols-2 gap-2 text-muted-foreground">
        <div>
          <div className="text-[10px] uppercase tracking-wide">Product size</div>
          <div className="font-medium text-foreground">{suggestion.productDimensions}</div>
        </div>
        <div>
          <div className="text-[10px] uppercase tracking-wide">Units per box</div>
          <div className="font-medium text-foreground">{suggestion.unitsPerBox}</div>
        </div>
        <div>
          <div className="text-[10px] uppercase tracking-wide">Ideal carton</div>
          <div className="font-medium text-foreground">
            {suggestion.boxLengthIn} x {suggestion.boxWidthIn} x {suggestion.boxHeightIn} in
          </div>
        </div>
        <div>
          <div className="text-[10px] uppercase tracking-wide">Carton weight</div>
          <div className="font-medium text-foreground">{suggestion.boxWeightLbs} lbs</div>
        </div>
      </div>
      <p className="text-muted-foreground">Layout: {suggestion.layout}</p>
    </div>
  );
}

export function PackingAdvisorChatbot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([STARTER_MESSAGE]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (open) {
      scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
      inputRef.current?.focus();
    }
  }, [messages, open, loading]);

  async function sendMessage() {
    const trimmed = input.trim();
    if (!trimmed || loading) return;

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: trimmed
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/packing-advisor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed })
      });

      const payload = (await response.json()) as {
        reply: string;
        suggestion?: PackingSuggestion | null;
        error?: string;
      };

      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: payload.error ?? payload.reply,
          suggestion: payload.suggestion ?? null
        }
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: "Something went wrong. Please try again in a moment.",
          suggestion: null
        }
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void sendMessage();
    }
  }

  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[60] flex flex-col items-end gap-3">
      {open ? (
        <div className="pointer-events-auto flex h-[min(560px,calc(100vh-6rem))] w-[min(380px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border bg-card shadow-2xl">
          <div className="flex items-center justify-between border-b bg-primary px-4 py-3 text-primary-foreground">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-foreground/15">
                <Sparkles className="h-4 w-4" />
              </div>
              <div>
                <div className="text-sm font-semibold">Packing Advisor</div>
                <div className="text-[11px] opacity-80">Box size & weight suggestions</div>
              </div>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-primary-foreground hover:bg-primary-foreground/15 hover:text-primary-foreground"
              onClick={() => setOpen(false)}
              aria-label="Close packing advisor"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={cn("flex", message.role === "user" ? "justify-end" : "justify-start")}
              >
                <div
                  className={cn(
                    "max-w-[90%] rounded-2xl px-3 py-2 text-sm whitespace-pre-wrap",
                    message.role === "user"
                      ? "bg-primary text-primary-foreground"
                      : "border bg-muted/40 text-foreground"
                  )}
                >
                  {message.role === "assistant" ? (
                    <div className="mb-1 flex items-center gap-1 text-[11px] font-medium text-muted-foreground">
                      <Bot className="h-3.5 w-3.5" />
                      Advisor
                    </div>
                  ) : null}
                  {message.content}
                  {message.suggestion ? <SuggestionCard suggestion={message.suggestion} /> : null}
                </div>
              </div>
            ))}
            {loading ? (
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Calculating ideal carton...
              </div>
            ) : null}
          </div>

          <div className="border-t p-3">
            <div className="flex items-end gap-2">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={handleKeyDown}
                rows={2}
                placeholder='Try: 20 oz tumbler, 6.6" H x 3.5" W'
                className="min-h-[44px] flex-1 resize-none rounded-xl border bg-background px-3 py-2 text-sm outline-none ring-offset-background focus-visible:ring-2 focus-visible:ring-ring"
              />
              <Button type="button" size="icon" disabled={loading || !input.trim()} onClick={() => void sendMessage()}>
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      ) : null}

      <Button
        type="button"
        size="lg"
        className="pointer-events-auto h-14 rounded-full px-5 shadow-lg"
        onClick={() => setOpen((value) => !value)}
      >
        {open ? <X className="mr-2 h-5 w-5" /> : <MessageSquare className="mr-2 h-5 w-5" />}
        {open ? "Close" : "Packing AI"}
      </Button>
    </div>
  );
}
