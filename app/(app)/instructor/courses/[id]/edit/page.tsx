import { notFound } from "next/navigation";
import { requireRole } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { CourseForm } from "@/components/course-form";
import { LessonManager } from "@/components/lesson-manager";
import { AssessmentManager } from "@/components/assessment-manager";

export default async function EditCoursePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireRole("INSTRUCTOR");
  const { id } = await params;

  const course = await prisma.course.findFirst({
    where: { id, instructorId: session.user.id },
    include: {
      lessons: { orderBy: { order: "asc" } },
      assessments: {
        include: { _count: { select: { questions: true } } },
      },
    },
  });
  if (!course) notFound();

  return (
    <div className="mx-auto max-w-3xl space-y-12">
      <div>
        <h1 className="font-display text-3xl font-semibold">Edit course</h1>
        <p className="mt-1 text-[var(--muted)]">{course.title}</p>
      </div>

      <CourseForm
        course={{
          id: course.id,
          title: course.title,
          description: course.description,
          published: course.published,
        }}
      />

      <LessonManager
        courseId={course.id}
        lessons={course.lessons.map((l) => ({
          id: l.id,
          title: l.title,
          content: l.content,
          order: l.order,
        }))}
      />

      <AssessmentManager
        courseId={course.id}
        lessons={course.lessons.map((l) => ({ id: l.id, title: l.title }))}
        assessments={course.assessments.map((a) => ({
          id: a.id,
          title: a.title,
          questionCount: a._count.questions,
        }))}
      />
    </div>
  );
}
