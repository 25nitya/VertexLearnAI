"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export function AssessmentManager({
  courseId,
  lessons,
  assessments,
}: {
  courseId: string;
  lessons: { id: string; title: string }[];
  assessments: { id: string; title: string; questionCount: number }[];
}) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [manualLoading, setManualLoading] = useState(false);

  async function generate(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const form = new FormData(e.currentTarget);
    const res = await fetch("/api/assessments/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        courseId,
        lessonId: form.get("lessonId") || undefined,
        title: form.get("title"),
        topic: form.get("topic"),
        count: Number(form.get("count") || 3),
      }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error || "Generation failed.");
      return;
    }
    router.refresh();
  }

  async function createManual(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setManualLoading(true);
    setError("");
    const form = new FormData(e.currentTarget);
    const choices = [
      String(form.get("c0")),
      String(form.get("c1")),
      String(form.get("c2")),
      String(form.get("c3")),
    ];
    const res = await fetch(`/api/courses/${courseId}/assessments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: form.get("title"),
        lessonId: form.get("lessonId") || undefined,
        questions: [
          {
            prompt: form.get("prompt"),
            choices,
            correctIndex: Number(form.get("correctIndex")),
            explanation: form.get("explanation") || undefined,
          },
        ],
      }),
    });
    const data = await res.json();
    setManualLoading(false);
    if (!res.ok) {
      setError(data.error || "Failed to create quiz.");
      return;
    }
    (e.target as HTMLFormElement).reset();
    router.refresh();
  }

  return (
    <section>
      <h2 className="text-lg font-semibold">Assessments</h2>
      <ul className="mt-3 divide-y divide-[var(--border)] border border-[var(--border)] bg-[var(--surface)]">
        {assessments.map((a) => (
          <li key={a.id} className="flex justify-between p-4 text-sm">
            <span className="font-medium">{a.title}</span>
            <Link
              href={`/courses/${courseId}/assessments/${a.id}`}
              className="text-[var(--teal-700)] hover:underline"
            >
              {a.questionCount} questions · Preview
            </Link>
          </li>
        ))}
        {assessments.length === 0 && (
          <li className="p-4 text-sm text-[var(--muted)]">No quizzes yet.</li>
        )}
      </ul>

      <form
        onSubmit={generate}
        className="mt-4 space-y-3 border border-[var(--border)] bg-[var(--surface)] p-4"
      >
        <p className="text-sm font-medium">Generate quiz with AI</p>
        <input
          name="title"
          required
          placeholder="Quiz title"
          className="input-field"
        />
        <input
          name="topic"
          required
          placeholder="Topic focus"
          className="input-field"
        />
        <select name="lessonId" className="input-field">
          <option value="">All course material</option>
          {lessons.map((l) => (
            <option key={l.id} value={l.id}>
              {l.title}
            </option>
          ))}
        </select>
        <input
          name="count"
          type="number"
          min={1}
          max={10}
          defaultValue={3}
          className="input-field"
        />
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? "Generating…" : "Generate with AI"}
        </button>
      </form>

      <form
        onSubmit={createManual}
        className="mt-4 space-y-3 border border-[var(--border)] bg-[var(--surface)] p-4"
      >
        <p className="text-sm font-medium">Create quiz manually (1 starter question)</p>
        <input
          name="title"
          required
          placeholder="Quiz title"
          className="input-field"
        />
        <select name="lessonId" className="input-field">
          <option value="">No linked lesson</option>
          {lessons.map((l) => (
            <option key={l.id} value={l.id}>
              {l.title}
            </option>
          ))}
        </select>
        <textarea
          name="prompt"
          required
          placeholder="Question prompt"
          className="input-field"
          rows={2}
        />
        <input name="c0" required placeholder="Choice A" className="input-field" />
        <input name="c1" required placeholder="Choice B" className="input-field" />
        <input name="c2" required placeholder="Choice C" className="input-field" />
        <input name="c3" required placeholder="Choice D" className="input-field" />
        <select name="correctIndex" className="input-field" defaultValue="0">
          <option value="0">Correct: A</option>
          <option value="1">Correct: B</option>
          <option value="2">Correct: C</option>
          <option value="3">Correct: D</option>
        </select>
        <input
          name="explanation"
          placeholder="Explanation (optional)"
          className="input-field"
        />
        <button type="submit" className="btn-primary" disabled={manualLoading}>
          {manualLoading ? "Saving…" : "Create quiz"}
        </button>
      </form>

      {error && <p className="mt-3 text-sm text-[var(--danger)]">{error}</p>}
    </section>
  );
}
