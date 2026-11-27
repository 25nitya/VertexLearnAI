import Link from "next/link";
import { notFound } from "next/navigation";
import { requireSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { EnrollButton } from "@/components/enroll-button";

export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await requireSession();

  const course = await prisma.course.findUnique({
    where: { id },
    include: {
      instructor: { select: { id: true, name: true } },
      lessons: { orderBy: { order: "asc" } },
      assessments: true,
      enrollments: {
        where: { userId: session.user.id },
        include: { progress: true },
      },
    },
  });

  if (!course) notFound();

  const isOwner = course.instructorId === session.user.id;
  const isInstructor = session.user.role === "INSTRUCTOR";
  if (!course.published && !isOwner) notFound();

  const enrollment = course.enrollments[0];
  const completed = new Set(enrollment?.progress.map((p) => p.lessonId) ?? []);

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl">
          <p className="text-sm text-[var(--muted)]">
            Instructor · {course.instructor.name}
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold">
            {course.title}
          </h1>
          <p className="mt-3 text-[var(--muted)]">{course.description}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {isOwner && (
            <>
              <Link
                href={`/instructor/courses/${course.id}/edit`}
                className="btn-secondary"
              >
                Edit
              </Link>
              <Link
                href={`/instructor/courses/${course.id}/analytics`}
                className="btn-secondary"
              >
                Analytics
              </Link>
            </>
          )}
          {!isInstructor && !enrollment && (
            <EnrollButton courseId={course.id} />
          )}
          {!isInstructor && enrollment && (
            <span className="inline-flex items-center rounded-md bg-[var(--teal-50)] px-3 py-2 text-sm font-medium text-[var(--teal-800)]">
              Enrolled
            </span>
          )}
        </div>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-3">
        <section className="lg:col-span-2">
          <h2 className="text-lg font-semibold">Lessons</h2>
          <ol className="mt-4 divide-y divide-[var(--border)] border border-[var(--border)] bg-[var(--surface)]">
            {course.lessons.map((lesson, i) => {
              const locked = !isOwner && !enrollment;
              const done = completed.has(lesson.id);
              return (
                <li key={lesson.id}>
                  {locked ? (
                    <div className="flex items-center gap-3 p-4 text-[var(--muted)]">
                      <span className="text-sm font-medium">{i + 1}.</span>
                      <span>{lesson.title}</span>
                      <span className="ml-auto text-xs">Enroll to access</span>
                    </div>
                  ) : (
                    <Link
                      href={`/courses/${course.id}/lessons/${lesson.id}`}
                      className="flex items-center gap-3 p-4 transition hover:bg-[var(--teal-50)]"
                    >
                      <span className="text-sm font-medium text-[var(--muted)]">
                        {i + 1}.
                      </span>
                      <span className="font-medium">{lesson.title}</span>
                      {done && (
                        <span className="ml-auto text-xs text-[var(--success)]">
                          Completed
                        </span>
                      )}
                    </Link>
                  )}
                </li>
              );
            })}
            {course.lessons.length === 0 && (
              <li className="p-4 text-sm text-[var(--muted)]">
                No lessons yet.
              </li>
            )}
          </ol>
        </section>

        <section>
          <h2 className="text-lg font-semibold">Assessments</h2>
          <ul className="mt-4 space-y-2 border border-[var(--border)] bg-[var(--surface)] p-4">
            {course.assessments.length === 0 && (
              <li className="text-sm text-[var(--muted)]">No quizzes yet.</li>
            )}
            {course.assessments.map((a) => (
              <li key={a.id}>
                {enrollment || isOwner ? (
                  <Link
                    href={`/courses/${course.id}/assessments/${a.id}`}
                    className="text-sm font-medium text-[var(--teal-800)] hover:underline"
                  >
                    {a.title}
                  </Link>
                ) : (
                  <span className="text-sm text-[var(--muted)]">{a.title}</span>
                )}
              </li>
            ))}
          </ul>
          <Link
            href={`/courses/${course.id}/assessments`}
            className="mt-3 inline-block text-sm text-[var(--teal-700)] hover:underline"
          >
            View all assessments
          </Link>
        </section>
      </div>
    </div>
  );
}
