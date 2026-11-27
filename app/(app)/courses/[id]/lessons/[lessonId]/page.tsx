import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requireSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { TutorChat } from "@/components/tutor-chat";
import { MarkCompleteButton } from "@/components/mark-complete-button";

export default async function LessonPage({
  params,
}: {
  params: Promise<{ id: string; lessonId: string }>;
}) {
  const { id, lessonId } = await params;
  const session = await requireSession();

  const lesson = await prisma.lesson.findFirst({
    where: { id: lessonId, courseId: id },
    include: {
      course: {
        include: {
          lessons: { orderBy: { order: "asc" }, select: { id: true, title: true, order: true } },
        },
      },
    },
  });
  if (!lesson) notFound();

  const isOwner = lesson.course.instructorId === session.user.id;
  const enrollment = await prisma.enrollment.findUnique({
    where: {
      userId_courseId: { userId: session.user.id, courseId: id },
    },
    include: { progress: true },
  });

  if (!isOwner && !enrollment) {
    redirect(`/courses/${id}`);
  }

  const completed = enrollment?.progress.some((p) => p.lessonId === lessonId);
  const idx = lesson.course.lessons.findIndex((l) => l.id === lessonId);
  const prev = lesson.course.lessons[idx - 1];
  const next = lesson.course.lessons[idx + 1];

  return (
    <div className="grid gap-8 xl:grid-cols-[1fr_360px]">
      <article>
        <Link
          href={`/courses/${id}`}
          className="text-sm text-[var(--teal-700)] hover:underline"
        >
          ← {lesson.course.title}
        </Link>
        <h1 className="mt-3 font-display text-3xl font-semibold">
          {lesson.title}
        </h1>
        <div className="prose-lesson mt-8 space-y-4 text-[var(--ink)]">
          {lesson.content.split("\n").map((line, i) => {
            if (line.startsWith("# "))
              return (
                <h2 key={i} className="font-display text-2xl font-semibold">
                  {line.slice(2)}
                </h2>
              );
            if (line.startsWith("## "))
              return (
                <h3 key={i} className="text-lg font-semibold">
                  {line.slice(3)}
                </h3>
              );
            if (line.startsWith("- "))
              return (
                <li key={i} className="ml-5 list-disc text-[var(--muted)]">
                  {formatInline(line.slice(2))}
                </li>
              );
            if (/^\d+\.\s/.test(line))
              return (
                <li key={i} className="ml-5 list-decimal text-[var(--muted)]">
                  {formatInline(line.replace(/^\d+\.\s/, ""))}
                </li>
              );
            if (!line.trim()) return <div key={i} className="h-2" />;
            return (
              <p key={i} className="leading-relaxed text-[var(--muted)]">
                {formatInline(line)}
              </p>
            );
          })}
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-6">
          <div className="flex gap-3">
            {prev && (
              <Link
                href={`/courses/${id}/lessons/${prev.id}`}
                className="btn-secondary"
              >
                Previous
              </Link>
            )}
            {next && (
              <Link
                href={`/courses/${id}/lessons/${next.id}`}
                className="btn-secondary"
              >
                Next
              </Link>
            )}
          </div>
          {enrollment && !completed && (
            <MarkCompleteButton courseId={id} lessonId={lessonId} />
          )}
          {completed && (
            <span className="text-sm text-[var(--success)]">Completed</span>
          )}
        </div>
      </article>

      <aside className="xl:sticky xl:top-8 xl:self-start">
        <TutorChat
          courseId={id}
          lessonId={lessonId}
          courseTitle={lesson.course.title}
          lessonTitle={lesson.title}
        />
      </aside>
    </div>
  );
}

function formatInline(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="font-semibold text-[var(--ink)]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={i}>{part}</span>;
  });
}
