import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/rbac";
import { createInitialState } from "@/data/roadmap";

const ALL_ROLES = ["STUDENT", "TEACHER", "SUPER_ADMIN"] as const;

export async function GET() {
  const { error, session } = await requireRole([...ALL_ROLES]);
  if (error || !session) return error!;

  let record = await prisma.roadmapRecord.findUnique({
    where: { userId: session.user.id },
  });

  if (!record) {
    const initial = createInitialState();
    try {
      record = await prisma.roadmapRecord.create({
        data: { userId: session.user.id, data: initial as unknown as object },
      });
    } catch (err: unknown) {
      if ((err as { code?: string })?.code === "P2002") {
        record = await prisma.roadmapRecord.findUnique({
          where: { userId: session.user.id },
        });
      } else {
        throw err;
      }
    }
    return NextResponse.json({ data: record?.data ?? initial });
  }

  return NextResponse.json({ data: record.data });
}

export async function PUT(request: Request) {
  const { error, session } = await requireRole([...ALL_ROLES]);
  if (error || !session) return error!;

  try {
    const body = await request.json();
    if (!body?.data || !Array.isArray(body.data.phases)) {
      return NextResponse.json({ error: "Invalid roadmap payload" }, { status: 400 });
    }

    await prisma.roadmapRecord.upsert({
      where: { userId: session.user.id },
      update: { data: body.data },
      create: { userId: session.user.id, data: body.data },
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Save roadmap error:", err);
    return NextResponse.json({ error: "Failed to save roadmap" }, { status: 500 });
  }
}
