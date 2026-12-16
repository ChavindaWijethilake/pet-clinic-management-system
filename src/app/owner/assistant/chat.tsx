"use client";

import { useState, useTransition } from "react";
import { askAction } from "./actions";
import { Alert, Button, Textarea } from "@/components/ui";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const SUGGESTIONS = [
  "How often should I bathe my dog in hot weather?",
  "What should I bring to my cat's first vet visit?",
  "How can I keep my rabbit cool?",
];

export function AssistantChat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function send(question: string) {
    const text = question.trim();
    if (!text || pending) return;
    const next: Message[] = [...messages, { role: "user", content: text }];
    setMessages(next);
    setInput("");
    setError(null);
    startTransition(async () => {
      const result = await askAction(next);
      if (result.ok) setMessages([...next, { role: "assistant", content: result.text }]);
      else {
        setError(result.message);
        setMessages(messages); // drop the unanswered question so it can be retried
        setInput(text);
      }
    });
  }

  return (
    <div className="space-y-4">
      <div className="min-h-64 space-y-3 rounded-xl border border-line bg-surface p-4" aria-live="polite">
        {messages.length === 0 && (
          <div className="space-y-2 text-sm text-muted">
            <p>Ask a general pet-care question. For example:</p>
            <div className="flex flex-wrap gap-2">
              {SUGGESTIONS.map((s) => (
                <button key={s} type="button" onClick={() => send(s)} className="min-h-8 rounded-full border border-line-strong/50 px-3 py-1 text-ink hover:bg-subtle">
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
            <div
              className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2 text-sm ${
                m.role === "user" ? "bg-brand-600 text-white" : "border border-line bg-subtle text-ink"
              }`}
            >
              {m.role === "user" ? <p className="sr-only">You asked:</p> : <p className="mb-1 text-xs font-semibold text-muted">AI-generated answer</p>}
              {m.content}
            </div>
          </div>
        ))}
        {pending && (
          <p className="text-sm text-muted" role="status">
            Writing an answer…
          </p>
        )}
      </div>

      {error && <Alert tone="danger">{error}</Alert>}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="flex flex-col gap-2 sm:flex-row sm:items-end"
      >
        <label htmlFor="question" className="sr-only">
          Your question
        </label>
        <Textarea
          id="question"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          maxLength={2000}
          rows={2}
          placeholder="Type your question…"
          className="flex-1"
        />
        <Button type="submit" disabled={pending || !input.trim()}>
          Ask
        </Button>
      </form>
    </div>
  );
}
