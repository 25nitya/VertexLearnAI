"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

type Lesson = {
  id: string;
  title: string;
  content: string;
  order: number;
};

export function LessonManager({
  courseId,
  lessons,
}: {
  courseId: string;
  lessons: Lesson[];
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function addLesson(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const form = new FormData(e.currentTarget);
    await fetch(`/api/courses/${courseId}/lessons`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: form.get("title"),
        content: form.get("content"),
      }),
    });
    (e.target as HTMLFormElement).reset();
    setLoading(false);
    router.refresh();
  }

  async function remove(lessonId: string) {
    await fetch(`/api/courses/${courseId}/lessons/${lessonId}`, {
      method: "DELETE",
    });
    router.refresh();
  }

  return (
    <section>
      <h2 className="text-lg font-semibold">Lessons</h2>
      <ul className="mt-3 divide-y divide-[var(--border)] border border-[var(--border)] bg-[var(--surface)]">
        {lessons.map((l) => (
          <li key={l.id} className="flex items-start justify-between gap-3 p-4">
            <div>
              <p className="font-medium">
                {l.order}. {l.title}
              </p>
              <p className="mt-1 line-clamp-2 text-sm text-[var(--muted)]">
                {l.content.slice(0, 140)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => remove(l.id)}
              className="text-xs text-[var(--danger)] hover:underline"
            >
              Delete
            </button>
          </li>
        ))}
        {lessons.length === 0 && (
          <li className="p-4 text-sm text-[var(--muted)]">No lessons yet.</li>
        )}
      </ul>

      <form
        onSubmit={addLesson}
        className="mt-4 space-y-3 border border-[var(--border)] bg-[var(--surface)] p-4"
      >
        <p className="text-sm font-medium">Add lesson</p>
        <input
          name="title"
          required
          placeholder="Lesson title"
          className="input-field"
        />
        <textarea
          name="content"
          required
          rows={6}
          placeholder="Markdown-ish content (# heading, ## sub, - bullets, **bold**)"
          className="input-field"
        />
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? "Adding…" : "Add lesson"}
        </button>
      </form>
    </section>
  );
}
