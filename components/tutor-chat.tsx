"use client";

import { FormEvent, useState } from "react";

type Msg = { role: "user" | "assistant"; content: string };

export function TutorChat({
  courseId,
  lessonId,
  courseTitle,
  lessonTitle,
  threadId: initialThreadId,
  initialMessages = [],
}: {
  courseId: string;
  lessonId?: string;
  courseTitle: string;
  lessonTitle?: string;
  threadId?: string;
  initialMessages?: Msg[];
}) {
  const [messages, setMessages] = useState<Msg[]>(initialMessages);
  const [threadId, setThreadId] = useState<string | undefined>(initialThreadId);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  async function send(e: FormEvent) {
    e.preventDefault();
    if (!input.trim() || loading) return;
    const userMsg = input.trim();
    setInput("");
    setMessages((m) => [...m, { role: "user", content: userMsg }]);
    setLoading(true);

    const res = await fetch("/api/tutor/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        courseId,
        lessonId,
        threadId,
        message: userMsg,
      }),
    });
    const data = await res.json();
    setLoading(false);
    if (data.threadId) setThreadId(data.threadId);
    setMessages((m) => [
      ...m,
      {
        role: "assistant",
        content: data.reply || data.error || "Something went wrong.",
      },
    ]);
  }

  return (
    <div className="flex h-[min(70vh,560px)] flex-col border border-[var(--border)] bg-[var(--surface)]">
      <div className="border-b border-[var(--border)] px-4 py-3">
        <p className="text-sm font-semibold text-[var(--teal-800)]">AI Tutor</p>
        <p className="text-xs text-[var(--muted)]">
          {courseTitle}
          {lessonTitle ? ` · ${lessonTitle}` : ""}
        </p>
      </div>
      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {messages.length === 0 && (
          <p className="text-sm text-[var(--muted)]">
            Ask a question about this lesson. The tutor will guide you—without
            spoiling quiz answers.
          </p>
        )}
        {messages.map((m, i) => (
          <div
            key={i}
            className={`rounded-md px-3 py-2 text-sm ${
              m.role === "user"
                ? "ml-6 bg-[var(--teal-50)] text-[var(--ink)]"
                : "mr-4 bg-[var(--background)] text-[var(--muted)]"
            }`}
          >
            {m.content}
          </div>
        ))}
        {loading && (
          <p className="text-xs text-[var(--muted)]">Tutor is thinking…</p>
        )}
      </div>
      <form
        onSubmit={send}
        className="flex gap-2 border-t border-[var(--border)] p-3"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask the tutor…"
          className="input-field"
        />
        <button
          type="submit"
          className="btn-primary shrink-0"
          disabled={loading}
        >
          Send
        </button>
      </form>
    </div>
  );
}
