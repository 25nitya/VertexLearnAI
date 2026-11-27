import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { z } from "zod";

const schema = z.object({
  title: z.string().min(2),
  content: z.string().min(10),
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
    include: { lessons: { orderBy: { order: "desc" }, take: 1 } },
  });
  if (!course) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const order = (course.lessons[0]?.order ?? 0) + 1;
  const lesson = await prisma.lesson.create({
    data: {
      courseId: id,
      title: parsed.data.title,
      content: parsed.data.content,
      order,
    },
  });

  return NextResponse.json({ lesson });
}
