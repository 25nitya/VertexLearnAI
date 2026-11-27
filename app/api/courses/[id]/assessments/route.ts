import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { z } from "zod";

const schema = z.object({
  title: z.string().min(3),
  lessonId: z.string().optional(),
  questions: z
    .array(
      z.object({
        prompt: z.string().min(3),
        choices: z.array(z.string()).length(4),
        correctIndex: z.number().int().min(0).max(3),
        explanation: z.string().optional(),
      })
    )
    .min(1),
});

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user || session.user.role !== "INSTRUCTOR") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const course = await prisma.course.findFirst({
    where: { id, instructorId: session.user.id },
  });
  if (!course) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const assessment = await prisma.assessment.create({
    data: {
      courseId: id,
      lessonId: parsed.data.lessonId || null,
      title: parsed.data.title,
      questions: {
        create: parsed.data.questions.map((q, i) => ({
          prompt: q.prompt,
          choices: JSON.stringify(q.choices),
          correctIndex: q.correctIndex,
          explanation: q.explanation || null,
          order: i + 1,
        })),
      },
    },
  });

  return NextResponse.json({ assessment });
}
