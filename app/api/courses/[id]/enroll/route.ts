import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (session.user.role !== "STUDENT") {
    return NextResponse.json(
      { error: "Only students can enroll." },
      { status: 403 }
    );
  }

  const { id } = await params;
  const course = await prisma.course.findFirst({
    where: { id, published: true },
  });
  if (!course) {
    return NextResponse.json({ error: "Course not found" }, { status: 404 });
  }

  await prisma.enrollment.upsert({
    where: {
      userId_courseId: { userId: session.user.id, courseId: id },
    },
    create: { userId: session.user.id, courseId: id },
    update: {},
  });

  return NextResponse.json({ ok: true });
}
