"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

type CourseData = {
  id: string;
  title: string;
  description: string;
  published: boolean;
};

export function CourseForm({ course }: { course?: CourseData }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const form = new FormData(e.currentTarget);
    const payload = {
      title: String(form.get("title")),
      description: String(form.get("description")),
      published: form.get("published") === "on",
    };

    const res = await fetch(
      course ? `/api/courses/${course.id}` : "/api/courses",
      {
        method: course ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
    );
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error || "Failed to save.");
      return;
    }
    router.push(`/instructor/courses/${data.course.id}/edit`);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 border border-[var(--border)] bg-[var(--surface)] p-6">
      <div>
        <label className="label" htmlFor="title">
          Title
        </label>
        <input
          id="title"
          name="title"
          required
          defaultValue={course?.title}
          className="input-field"
        />
      </div>
      <div>
        <label className="label" htmlFor="description">
          Description
        </label>
        <textarea
          id="description"
          name="description"
          required
          rows={4}
          defaultValue={course?.description}
          className="input-field"
        />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="published"
          defaultChecked={course?.published}
        />
        Published (visible in student catalog)
      </label>
      {error && <p className="text-sm text-[var(--danger)]">{error}</p>}
      <button type="submit" className="btn-primary" disabled={loading}>
        {loading ? "Saving…" : course ? "Save changes" : "Create course"}
      </button>
    </form>
  );
}
