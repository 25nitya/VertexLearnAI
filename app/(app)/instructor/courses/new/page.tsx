import { requireRole } from "@/lib/session";
import { CourseForm } from "@/components/course-form";

export default async function NewCoursePage() {
  await requireRole("INSTRUCTOR");

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="font-display text-3xl font-semibold">Create a course</h1>
      <p className="mt-1 text-[var(--muted)]">
        Add a title and description, then publish when ready.
      </p>
      <div className="mt-8">
        <CourseForm />
      </div>
    </div>
  );
}
