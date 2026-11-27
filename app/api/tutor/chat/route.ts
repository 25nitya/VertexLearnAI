import { auth } from "@/lib/auth";
import {
  AI_UNAVAILABLE_MESSAGE,
  getOpenAI,
  getOpenAIModel,
} from "@/lib/openai";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { z } from "zod";

const schema = z.object({
  courseId: z.string(),
  lessonId: z.string().optional(),
  threadId: z.string().optional(),
  message: z.string().min(1).max(4000),
});

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  const { courseId, lessonId, message } = parsed.data;
  let threadId = parsed.data.threadId;

  const course = await prisma.course.findUnique({
    where: { id: courseId },
    include: {
      lessons: lessonId
        ? { where: { id: lessonId } }
        : { take: 0 },
    },
  });
  if (!course) {
    return NextResponse.json({ error: "Course not found" }, { status: 404 });
  }

  const isOwner = course.instructorId === session.user.id;
  if (!isOwner) {
    const enrollment = await prisma.enrollment.findUnique({
      where: {
        userId_courseId: { userId: session.user.id, courseId },
      },
    });
    if (!enrollment) {
      return NextResponse.json({ error: "Not enrolled" }, { status: 403 });
    }
  }

  const lesson = lessonId
    ? await prisma.lesson.findFirst({ where: { id: lessonId, courseId } })
    : null;

  if (!threadId) {
    const thread = await prisma.tutorThread.create({
      data: {
        courseId,
        userId: session.user.id,
        lessonId: lessonId || null,
        title: lesson
          ? `Help: ${lesson.title}`
          : `Chat: ${course.title}`,
      },
    });
    threadId = thread.id;
  } else {
    const existing = await prisma.tutorThread.findFirst({
      where: { id: threadId, userId: session.user.id },
    });
    if (!existing) {
      return NextResponse.json({ error: "Thread not found" }, { status: 404 });
    }
  }

  await prisma.tutorMessage.create({
    data: { threadId, role: "user", content: message },
  });

  const history = await prisma.tutorMessage.findMany({
    where: { threadId },
    orderBy: { createdAt: "asc" },
    take: 20,
  });

  const openai = getOpenAI();
  let reply: string;

  if (!openai) {
    reply = AI_UNAVAILABLE_MESSAGE;
  } else {
    const lessonExcerpt = lesson
      ? lesson.content.slice(0, 2500)
      : "No specific lesson selected.";

    try {
      const completion = await openai.chat.completions.create({
        model: getOpenAIModel(),
        messages: [
          {
            role: "system",
            content: `You are the VertexLearn AI tutor. Be Socratic, encouraging, and concise.
Course: ${course.title}
Lesson context:
${lessonExcerpt}

Rules:
- Help the student understand concepts; ask clarifying questions when useful.
- Never reveal full quiz answers or dump answer keys.
- Use plain language appropriate for online learners.`,
          },
          ...history.map((m) => ({
            role: m.role as "user" | "assistant",
            content: m.content,
          })),
        ],
        temperature: 0.6,
        max_tokens: 600,
      });
      reply =
        completion.choices[0]?.message?.content?.trim() ||
        "I could not generate a reply. Please try again.";
    }      catch (error: unknown) {
      console.error("OpenAI tutor request failed:", error);

      reply =
        "The AI tutor could not connect to the AI service. Please check the server logs.";
    }
  }

  await prisma.tutorMessage.create({
    data: { threadId, role: "assistant", content: reply },
  });
  await prisma.tutorThread.update({
    where: { id: threadId },
    data: { updatedAt: new Date() },
  });

  return NextResponse.json({ threadId, reply });
}
