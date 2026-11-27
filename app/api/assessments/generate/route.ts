import { auth } from "@/lib/auth";
import {
  AI_UNAVAILABLE_MESSAGE,
  getOpenAI,
  getOpenAIModel,
} from "@/lib/openai";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { z } from "zod";

const requestSchema = z.object({
  courseId: z.string(),
  lessonId: z.string().optional(),
  title: z.string().min(3),
  topic: z.string().min(3),
  count: z.number().int().min(1).max(10).default(3),
});

const generatedSchema = z.object({
  questions: z.array(
    z.object({
      prompt: z.string(),
      choices: z.array(z.string()).length(4),
      correctIndex: z.number().int().min(0).max(3),
      explanation: z.string().optional(),
    })
  ),
});

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user || session.user.role !== "INSTRUCTOR") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = requestSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  const { courseId, lessonId, title, topic, count } = parsed.data;
  const course = await prisma.course.findFirst({
    where: { id: courseId, instructorId: session.user.id },
    include: {
      lessons: lessonId ? { where: { id: lessonId } } : true,
    },
  });
  if (!course) {
    return NextResponse.json({ error: "Course not found" }, { status: 404 });
  }

  const openai = getOpenAI();
  if (!openai) {
    return NextResponse.json(
      { error: AI_UNAVAILABLE_MESSAGE },
      { status: 503 }
    );
  }

  const context =
    course.lessons.map((l) => `${l.title}\n${l.content.slice(0, 800)}`).join(
      "\n\n"
    ) || course.description;

  try {
    const completion = await openai.chat.completions.create({
      model: getOpenAIModel(),
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: `Generate a multiple-choice quiz as JSON:
{"questions":[{"prompt":"...","choices":["A","B","C","D"],"correctIndex":0,"explanation":"..."}]}
Exactly ${count} questions. correctIndex is 0-3.`,
        },
        {
          role: "user",
          content: `Course: ${course.title}\nTopic: ${topic}\nMaterial:\n${context}`,
        },
      ],
      temperature: 0.4,
    });

    const raw = completion.choices[0]?.message?.content || "{}";
    const json = generatedSchema.parse(JSON.parse(raw));

    const assessment = await prisma.assessment.create({
      data: {
        courseId,
        lessonId: lessonId || null,
        title,
        questions: {
          create: json.questions.map((q, i) => ({
            prompt: q.prompt,
            choices: JSON.stringify(q.choices),
            correctIndex: q.correctIndex,
            explanation: q.explanation || null,
            order: i + 1,
          })),
        },
      },
      include: { questions: true },
    });

    return NextResponse.json({ assessment });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Failed to generate assessment." },
      { status: 500 }
    );
  }
}
