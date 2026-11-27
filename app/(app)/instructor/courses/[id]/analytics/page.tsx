import Link from "next/link";
import { notFound } from "next/navigation";
import { requireRole } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { InstructorCharts } from "@/components/instructor-charts";

export default async function CourseAnalyticsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireRole("INSTRUCTOR");
  const { id } = await params;

  const course = await prisma.course.findFirst({
    where: { id, instructorId: session.user.id },
    include: {
      enrollments: {
        include: {
          user: { select: { name: true, email: true } },
          progress: true,
        },
      },
      lessons: true,
      assessments: {
        include: {
          attempts: {
            include: { user: { select: { name: true } } },
            orderBy: { submittedAt: "desc" },
          },
        },
      },
    },
  });
  if (!course) notFound();

  const scores = course.assessments.flatMap((a) =>
    a.attempts.map((t) => t.score)
  );
  const avgScore =
    scores.length > 0
      ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
      : 0;

  const chartData = [
    {
      name:
        course.title.length > 22
          ? `${course.title.slice(0, 22)}…`
          : course.title,
      enrollments: course.enrollments.length,
      avgScore,
    },
  ];

  return (
    <div>
      <Link
        href={`/courses/${course.id}`}
        className="text-sm text-[var(--teal-700)] hover:underline"
      >
        ← {course.title}
      </Link>
      <h1 className="mt-3 font-display text-3xl font-semibold">Analytics</h1>
      <p className="mt-1 text-[var(--muted)]">
        Enrollments, lesson completion, and assessment scores.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="border border-[var(--border)] bg-[var(--surface)] p-4">
          <p className="text-xs uppercase text-[var(--muted)]">Enrollments</p>
          <p className="font-display text-3xl font-semibold text-[var(--teal-800)]">
            {course.enrollments.length}
          </p>
        </div>
        <div className="border border-[var(--border)] bg-[var(--surface)] p-4">
          <p className="text-xs uppercase text-[var(--muted)]">Lessons</p>
          <p className="font-display text-3xl font-semibold text-[var(--teal-800)]">
            {course.lessons.length}
          </p>
        </div>
        <div className="border border-[var(--border)] bg-[var(--surface)] p-4">
          <p className="text-xs uppercase text-[var(--muted)]">Avg quiz score</p>
          <p className="font-display text-3xl font-semibold text-[var(--teal-800)]">
            {avgScore}%
          </p>
        </div>
      </div>

      <div className="mt-8">
        <InstructorCharts data={chartData} />
      </div>

      <section className="mt-10">
        <h2 className="text-lg font-semibold">Students</h2>
        <ul className="mt-3 divide-y divide-[var(--border)] border border-[var(--border)] bg-[var(--surface)]">
          {course.enrollments.length === 0 && (
            <li className="p-4 text-sm text-[var(--muted)]">No enrollments yet.</li>
          )}
          {course.enrollments.map((e) => {
            const pct =
              course.lessons.length === 0
                ? 0
                : Math.round((e.progress.length / course.lessons.length) * 100);
            return (
              <li key={e.id} className="flex justify-between gap-3 p-4 text-sm">
                <div>
                  <p className="font-medium">{e.user.name}</p>
                  <p className="text-[var(--muted)]">{e.user.email}</p>
                </div>
                <p className="text-[var(--muted)]">{pct}% complete</p>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-semibold">Recent attempts</h2>
        <ul className="mt-3 divide-y divide-[var(--border)] border border-[var(--border)] bg-[var(--surface)]">
          {course.assessments.flatMap((a) =>
            a.attempts.slice(0, 5).map((t) => (
              <li key={t.id} className="flex justify-between p-4 text-sm">
                <span>
                  {t.user.name} · {a.title}
                </span>
                <span className="font-medium text-[var(--teal-800)]">
                  {t.score}%
                </span>
              </li>
            ))
          )}
          {scores.length === 0 && (
            <li className="p-4 text-sm text-[var(--muted)]">No attempts yet.</li>
          )}
        </ul>
      </section>
    </div>
  );
}
