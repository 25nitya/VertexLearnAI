import Link from "next/link";
import { requireSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export default async function CoursesPage() {
  const session = await requireSession();
  const isInstructor = session.user.role === "INSTRUCTOR";

  if (isInstructor) {
    const courses = await prisma.course.findMany({
      where: { instructorId: session.user.id },
      include: {
        _count: { select: { lessons: true, enrollments: true } },
      },
      orderBy: { updatedAt: "desc" },
    });

    return (
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-3xl font-semibold">My courses</h1>
            <p className="mt-1 text-[var(--muted)]">
              Create, publish, and manage your curriculum.
            </p>
          </div>
          <Link href="/instructor/courses/new" className="btn-primary">
            New course
          </Link>
        </div>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2">
          {courses.map((c) => (
            <li key={c.id}>
              <Link
                href={`/courses/${c.id}`}
                className="block h-full border border-[var(--border)] bg-[var(--surface)] p-5 transition hover:border-[var(--teal-600)]"
              >
                <div className="flex items-start justify-between gap-2">
                  <h2 className="font-semibold text-[var(--ink)]">{c.title}</h2>
                  <span className="shrink-0 text-xs uppercase text-[var(--muted)]">
                    {c.published ? "Live" : "Draft"}
                  </span>
                </div>
                <p className="mt-2 line-clamp-2 text-sm text-[var(--muted)]">
                  {c.description}
                </p>
                <p className="mt-4 text-xs text-[var(--muted)]">
                  {c._count.lessons} lessons · {c._count.enrollments} enrolled
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  const courses = await prisma.course.findMany({
    where: { published: true },
    include: {
      instructor: { select: { name: true } },
      enrollments: { where: { userId: session.user.id } },
      _count: { select: { lessons: true } },
    },
    orderBy: { title: "asc" },
  });

  return (
    <div>
      <h1 className="font-display text-3xl font-semibold">Course catalog</h1>
      <p className="mt-1 text-[var(--muted)]">
        Browse published courses and enroll to start learning.
      </p>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        {courses.map((c) => {
          const enrolled = c.enrollments.length > 0;
          return (
            <li key={c.id}>
              <Link
                href={`/courses/${c.id}`}
                className="block h-full border border-[var(--border)] bg-[var(--surface)] p-5 transition hover:border-[var(--teal-600)]"
              >
                <h2 className="font-semibold text-[var(--ink)]">{c.title}</h2>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  by {c.instructor.name}
                </p>
                <p className="mt-2 line-clamp-3 text-sm text-[var(--muted)]">
                  {c.description}
                </p>
                <p className="mt-4 text-xs font-medium text-[var(--teal-700)]">
                  {c._count.lessons} lessons
                  {enrolled ? " · Enrolled" : ""}
                </p>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
