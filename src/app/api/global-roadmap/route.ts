import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/rbac";
import { DEFAULT_PHASES, mergeWithDefaultPhases, type RoadmapPhase } from "@/data/roadmap";

// All signed-in users (STUDENT, TEACHER, SUPER_ADMIN) can read the shared global curriculum & live teaching state
export async function GET() {
  const { error } = await requireRole(["STUDENT", "TEACHER", "SUPER_ADMIN"]);
  if (error) return error;

  let record = await prisma.globalRoadmap.findUnique({
    where: { id: "default" },
  });

  if (!record) {
    record = await prisma.globalRoadmap.create({
      data: {
        id: "default",
        phases: DEFAULT_PHASES as unknown as object,
        teaching: {},
      },
    });
  } else {
    const existingPhases = Array.isArray(record.phases)
      ? (record.phases as unknown as RoadmapPhase[])
      : [];
    const merged = mergeWithDefaultPhases(existingPhases);
    if (merged.changed) {
      record = await prisma.globalRoadmap.update({
        where: { id: "default" },
        data: { phases: merged.phases as unknown as object },
      });
    }
  }

  return NextResponse.json({
    phases: record.phases,
    teaching: record.teaching,
    updatedAt: record.updatedAt,
  });
}

// Only TEACHER and SUPER_ADMIN can update global curriculum or class teaching progress
export async function PUT(request: Request) {
  const { error, session } = await requireRole(["TEACHER", "SUPER_ADMIN"]);
  if (error || !session) return error!;

  try {
    const body = await request.json();
    if (!Array.isArray(body?.phases) || typeof body?.teaching !== "object") {
      return NextResponse.json({ error: "Invalid global roadmap payload" }, { status: 400 });
    }

    const updated = await prisma.globalRoadmap.upsert({
      where: { id: "default" },
      update: {
        phases: body.phases,
        teaching: body.teaching,
        updatedById: session.user.id,
      },
      create: {
        id: "default",
        phases: body.phases,
        teaching: body.teaching,
        updatedById: session.user.id,
      },
    });

    return NextResponse.json({ ok: true, updatedAt: updated.updatedAt });
  } catch (err) {
    console.error("Update global roadmap error:", err);
    return NextResponse.json({ error: "Failed to update global roadmap" }, { status: 500 });
  }
}
