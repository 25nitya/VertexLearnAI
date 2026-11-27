import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requireSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export default async function AssessmentsListPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await requireSession();

  const course = await prisma.course.findUnique({
    where: { id },
    include: {
      assessments: {
        include: {
          _count: { select: { questions: true } },
          attempts: {
            where: { userId: session.user.id },
            orderBy: { submittedAt: "desc" },
            take: 1,
          },
        },
      },
    },
  });
  if (!course) notFound();

  const isOwner = course.instructorId === session.user.id;
  const enrollment = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId: session.user.id, courseId: id } },
  });
  if (!isOwner && !enrollment) redirect(`/courses/${id}`);

  return (
    <div>
      <Link href={`/courses/${id}`} className="text-sm text-[var(--teal-700)] hover:underline">
        ← {course.title}
      </Link>
      <h1 className="mt-3 font-display text-3xl font-semibold">Assessments</h1>
      <ul className="mt-6 divide-y divide-[var(--border)] border border-[var(--border)] bg-[var(--surface)]">
        {course.assessments.map((a) => (
          <li key={a.id} className="flex items-center justify-between gap-3 p-4">
            <div>
              <Link
                href={`/courses/${id}/assessments/${a.id}`}
                className="font-medium text-[var(--teal-800)] hover:underline"
              >
                {a.title}
              </Link>
              <p className="text-sm text-[var(--muted)]">
                {a._count.questions} questions
                {a.attempts[0]
                  ? ` · Last score ${a.attempts[0].score}%`
                  : ""}
              </p>
            </div>
            <Link
              href={`/courses/${id}/assessments/${a.id}`}
              className="btn-secondary !py-1.5 !text-xs"
            >
              {a.attempts[0] ? "Retake" : "Start"}
            </Link>
          </li>
        ))}
        {course.assessments.length === 0 && (
          <li className="p-4 text-sm text-[var(--muted)]">No assessments yet.</li>
        )}
      </ul>
    </div>
  );
}
