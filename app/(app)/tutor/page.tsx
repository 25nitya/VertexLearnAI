import Link from "next/link";
import { requireSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { TutorChat } from "@/components/tutor-chat";

export default async function TutorPage({
  searchParams,
}: {
  searchParams: Promise<{ thread?: string }>;
}) {
  const session = await requireSession();
  const { thread: threadParam } = await searchParams;

  const threads = await prisma.tutorThread.findMany({
    where: { userId: session.user.id },
    include: {
      course: true,
      messages: { orderBy: { createdAt: "asc" }, take: 50 },
    },
    orderBy: { updatedAt: "desc" },
  });

  const active =
    threads.find((t) => t.id === threadParam) || threads[0] || null;

  const enrollments = await prisma.enrollment.findMany({
    where: { userId: session.user.id },
    include: { course: true },
  });

  const owned =
    session.user.role === "INSTRUCTOR"
      ? await prisma.course.findMany({
          where: { instructorId: session.user.id },
        })
      : [];

  const courses =
    session.user.role === "INSTRUCTOR"
      ? owned
      : enrollments.map((e) => e.course);

  return (
    <div>
      <h1 className="font-display text-3xl font-semibold">AI Tutor</h1>
      <p className="mt-1 text-[var(--muted)]">
        Continue past conversations or open a lesson to chat in context.
      </p>

      <div className="mt-8 grid gap-6 lg:grid-cols-[240px_1fr]">
        <aside className="border border-[var(--border)] bg-[var(--surface)]">
          <p className="border-b border-[var(--border)] px-3 py-2 text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
            Threads
          </p>
          <ul className="max-h-[480px] overflow-y-auto">
            {threads.length === 0 && (
              <li className="p-3 text-sm text-[var(--muted)]">
                No threads yet.
              </li>
            )}
            {threads.map((t) => (
              <li key={t.id}>
                <Link
                  href={`/tutor?thread=${t.id}`}
                  className={`block border-b border-[var(--border)] px-3 py-2.5 text-sm hover:bg-[var(--teal-50)] ${
                    active?.id === t.id ? "bg-[var(--teal-50)]" : ""
                  }`}
                >
                  <span className="font-medium text-[var(--ink)]">
                    {t.title || t.course.title}
                  </span>
                  <span className="mt-0.5 block text-xs text-[var(--muted)]">
                    {t.course.title}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </aside>

        <div>
          {active ? (
            <TutorChat
              courseId={active.courseId}
              lessonId={active.lessonId || undefined}
              courseTitle={active.course.title}
              threadId={active.id}
              key={active.id}
              initialMessages={active.messages.map((m) => ({
                role: m.role as "user" | "assistant",
                content: m.content,
              }))}
            />
          ) : courses[0] ? (
            <div>
              <p className="mb-3 text-sm text-[var(--muted)]">
                Start a new chat for {courses[0].title}:
              </p>
              <TutorChat
                courseId={courses[0].id}
                courseTitle={courses[0].title}
              />
            </div>
          ) : (
            <div className="border border-dashed border-[var(--border)] bg-[var(--surface)] p-8 text-sm text-[var(--muted)]">
              Enroll in a course (or create one as an instructor) to use the AI
              tutor.{" "}
              <Link href="/courses" className="text-[var(--teal-700)] hover:underline">
                Browse courses
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
