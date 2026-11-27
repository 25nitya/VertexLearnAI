import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requireSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { QuizTaker } from "@/components/quiz-taker";

export default async function AssessmentPage({
  params,
}: {
  params: Promise<{ id: string; aid: string }>;
}) {
  const { id, aid } = await params;
  const session = await requireSession();

  const assessment = await prisma.assessment.findFirst({
    where: { id: aid, courseId: id },
    include: {
      course: true,
      questions: { orderBy: { order: "asc" } },
      attempts: {
        where: { userId: session.user.id },
        orderBy: { submittedAt: "desc" },
        take: 1,
      },
    },
  });
  if (!assessment) notFound();

  const isOwner = assessment.course.instructorId === session.user.id;
  const enrollment = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId: session.user.id, courseId: id } },
  });
  if (!isOwner && !enrollment) redirect(`/courses/${id}`);

  const questions = assessment.questions.map((q) => ({
    id: q.id,
    prompt: q.prompt,
    choices: JSON.parse(q.choices) as string[],
    explanation: q.explanation,
    correctIndex: isOwner ? q.correctIndex : undefined,
  }));

  const lastAttempt = assessment.attempts[0];

  return (
    <div className="mx-auto max-w-2xl">
      <Link
        href={`/courses/${id}/assessments`}
        className="text-sm text-[var(--teal-700)] hover:underline"
      >
        ← Assessments
      </Link>
      <h1 className="mt-3 font-display text-3xl font-semibold">
        {assessment.title}
      </h1>
      <p className="mt-1 text-sm text-[var(--muted)]">
        {assessment.course.title} · {questions.length} questions
      </p>

      {lastAttempt && (
        <div className="mt-4 border border-[var(--teal-100)] bg-[var(--teal-50)] px-4 py-3 text-sm text-[var(--teal-800)]">
          Last attempt: <strong>{lastAttempt.score}%</strong> on{" "}
          {lastAttempt.submittedAt.toLocaleString()}
        </div>
      )}

      <div className="mt-8">
        <QuizTaker
          courseId={id}
          assessmentId={aid}
          questions={questions}
          showAnswers={isOwner}
        />
      </div>
    </div>
  );
}
