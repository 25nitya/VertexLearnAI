import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { scoreQuiz } from "@/lib/scoring";
import { NextResponse } from "next/server";
import { z } from "zod";

const schema = z.object({
  answers: z.record(z.string(), z.number()),
});

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string; aid: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id, aid } = await params;
  const body = schema.safeParse(await req.json());
  if (!body.success) {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  const assessment = await prisma.assessment.findFirst({
    where: { id: aid, courseId: id },
    include: {
      course: true,
      questions: true,
    },
  });
  if (!assessment) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const isOwner = assessment.course.instructorId === session.user.id;
  if (!isOwner) {
    const enrollment = await prisma.enrollment.findUnique({
      where: {
        userId_courseId: { userId: session.user.id, courseId: id },
      },
    });
    if (!enrollment) {
      return NextResponse.json({ error: "Not enrolled" }, { status: 403 });
    }
  }

  const { score, details } = scoreQuiz(
    assessment.questions.map((q) => ({
      id: q.id,
      correctIndex: q.correctIndex,
    })),
    body.data.answers
  );

  await prisma.attempt.create({
    data: {
      assessmentId: aid,
      userId: session.user.id,
      answers: JSON.stringify(body.data.answers),
      score,
    },
  });

  const explanations: Record<string, string | null> = {};
  const correctIndexes: Record<string, number> = {};
  for (const q of assessment.questions) {
    explanations[q.id] = q.explanation;
    correctIndexes[q.id] = q.correctIndex;
  }

  return NextResponse.json({ score, details, explanations, correctIndexes });
}
