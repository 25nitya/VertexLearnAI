import Link from "next/link";
import { requireSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { InstructorCharts } from "@/components/instructor-charts";

export default async function DashboardPage() {
  const session = await requireSession();
  const isInstructor = session.user.role === "INSTRUCTOR";

  if (isInstructor) {
    const courses = await prisma.course.findMany({
      where: { instructorId: session.user.id },
      include: {
        enrollments: true,
        assessments: { include: { attempts: true } },
        lessons: true,
      },
      orderBy: { updatedAt: "desc" },
    });

    const totalEnrollments = courses.reduce(
      (sum, c) => sum + c.enrollments.length,
      0
    );
    const chartData = courses.map((c) => {
      const scores = c.assessments.flatMap((a) => a.attempts.map((t) => t.score));
      const avg =
        scores.length > 0
          ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
          : 0;
      return {
        name: c.title.length > 22 ? `${c.title.slice(0, 22)}…` : c.title,
        enrollments: c.enrollments.length,
        avgScore: avg,
      };
    });

    return (
      <div>
        <h1 className="font-display text-3xl font-semibold text-[var(--ink)]">
          Instructor dashboard
        </h1>
        <p className="mt-1 text-[var(--muted)]">
          Track courses, enrollments, and assessment performance.
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <Stat label="Courses" value={courses.length} />
          <Stat label="Enrollments" value={totalEnrollments} />
          <Stat
            label="Published"
            value={courses.filter((c) => c.published).length}
          />
        </div>

        <div className="mt-8">
          <InstructorCharts data={chartData} />
        </div>

        <div className="mt-8 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Your courses</h2>
          <Link href="/instructor/courses/new" className="btn-primary">
            New course
          </Link>
        </div>
        <ul className="mt-4 divide-y divide-[var(--border)] border border-[var(--border)] bg-[var(--surface)]">
          {courses.length === 0 && (
            <li className="p-4 text-sm text-[var(--muted)]">
              No courses yet. Create your first one.
            </li>
          )}
          {courses.map((c) => (
            <li
              key={c.id}
              className="flex flex-wrap items-center justify-between gap-3 p-4"
            >
              <div>
                <Link
                  href={`/courses/${c.id}`}
                  className="font-medium text-[var(--teal-800)] hover:underline"
                >
                  {c.title}
                </Link>
                <p className="text-sm text-[var(--muted)]">
                  {c.enrollments.length} enrolled · {c.lessons.length} lessons ·{" "}
                  {c.published ? "Published" : "Draft"}
                </p>
              </div>
              <div className="flex gap-2">
                <Link
                  href={`/instructor/courses/${c.id}/edit`}
                  className="btn-secondary !py-1.5 !text-xs"
                >
                  Edit
                </Link>
                <Link
                  href={`/instructor/courses/${c.id}/analytics`}
                  className="btn-secondary !py-1.5 !text-xs"
                >
                  Analytics
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  const enrollments = await prisma.enrollment.findMany({
    where: { userId: session.user.id },
    include: {
      course: { include: { lessons: true, assessments: true } },
      progress: true,
    },
    orderBy: { createdAt: "desc" },
  });

  const attempts = await prisma.attempt.findMany({
    where: { userId: session.user.id },
    include: { assessment: true },
    orderBy: { submittedAt: "desc" },
    take: 5,
  });

  const threads = await prisma.tutorThread.findMany({
    where: { userId: session.user.id },
    include: { course: true },
    orderBy: { updatedAt: "desc" },
    take: 3,
  });

  const unfinished = await prisma.assessment.findMany({
    where: {
      course: { enrollments: { some: { userId: session.user.id } } },
      attempts: { none: { userId: session.user.id } },
    },
    include: { course: true },
    take: 5,
  });

  return (
    <div>
      <h1 className="font-display text-3xl font-semibold text-[var(--ink)]">
        Welcome back, {(session.user.name || "Learner").split(" ")[0]}
      </h1>
      <p className="mt-1 text-[var(--muted)]">
        Continue learning, ask the tutor, or take a quiz.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <Stat label="Enrolled courses" value={enrollments.length} />
        <Stat label="Quizzes taken" value={attempts.length} />
        <Stat label="Tutor threads" value={threads.length} />
      </div>

      <section className="mt-10">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Your courses</h2>
          <Link href="/courses" className="text-sm text-[var(--teal-700)] hover:underline">
            Browse catalog
          </Link>
        </div>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {enrollments.length === 0 && (
            <li className="col-span-full border border-dashed border-[var(--border)] bg-[var(--surface)] p-6 text-sm text-[var(--muted)]">
              You are not enrolled yet.{" "}
              <Link href="/courses" className="text-[var(--teal-700)] hover:underline">
                Explore courses
              </Link>
            </li>
          )}
          {enrollments.map((e) => {
            const pct =
              e.course.lessons.length === 0
                ? 0
                : Math.round(
                    (e.progress.length / e.course.lessons.length) * 100
                  );
            return (
              <li key={e.id}>
                <Link
                  href={`/courses/${e.courseId}`}
                  className="block border border-[var(--border)] bg-[var(--surface)] p-4 transition hover:border-[var(--teal-600)]"
                >
                  <p className="font-medium">{e.course.title}</p>
                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[var(--teal-50)]">
                    <div
                      className="h-full bg-[var(--teal-600)]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="mt-2 text-xs text-[var(--muted)]">
                    {pct}% complete
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <div className="mt-10 grid gap-8 lg:grid-cols-2">
        <section>
          <h2 className="text-lg font-semibold">Quizzes to finish</h2>
          <ul className="mt-3 space-y-2">
            {unfinished.length === 0 && (
              <li className="text-sm text-[var(--muted)]">You are caught up.</li>
            )}
            {unfinished.map((a) => (
              <li key={a.id}>
                <Link
                  href={`/courses/${a.courseId}/assessments/${a.id}`}
                  className="text-sm text-[var(--teal-800)] hover:underline"
                >
                  {a.title} · {a.course.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="text-lg font-semibold">Recent tutor chats</h2>
          <ul className="mt-3 space-y-2">
            {threads.length === 0 && (
              <li className="text-sm text-[var(--muted)]">
                No chats yet — open a lesson and ask the AI tutor.
              </li>
            )}
            {threads.map((t) => (
              <li key={t.id}>
                <Link
                  href={`/tutor?thread=${t.id}`}
                  className="text-sm text-[var(--teal-800)] hover:underline"
                >
                  {t.title || t.course.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="border border-[var(--border)] bg-[var(--surface)] p-4">
      <p className="text-xs uppercase tracking-wide text-[var(--muted)]">
        {label}
      </p>
      <p className="mt-1 font-display text-3xl font-semibold text-[var(--teal-800)]">
        {value}
      </p>
    </div>
  );
}
