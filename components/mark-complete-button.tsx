"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function MarkCompleteButton({
  courseId,
  lessonId,
}: {
  courseId: string;
  lessonId: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function complete() {
    setLoading(true);
    await fetch(`/api/courses/${courseId}/lessons/${lessonId}/complete`, {
      method: "POST",
    });
    setLoading(false);
    router.refresh();
  }

  return (
    <button type="button" className="btn-primary" onClick={complete} disabled={loading}>
      {loading ? "Saving…" : "Mark complete"}
    </button>
  );
}
