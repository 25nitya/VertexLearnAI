"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function EnrollButton({ courseId }: { courseId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function enroll() {
    setLoading(true);
    await fetch(`/api/courses/${courseId}/enroll`, { method: "POST" });
    setLoading(false);
    router.refresh();
  }

  return (
    <button type="button" className="btn-primary" onClick={enroll} disabled={loading}>
      {loading ? "Enrolling…" : "Enroll"}
    </button>
  );
}
