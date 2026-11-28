import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/rbac";
import { computeRoadmapStats } from "@/lib/roadmap-stats";
import type { RoadmapState } from "@/data/roadmap";

type Context = {
  params: Promise<{ userId: string }>;
};

// Strictly SUPER_ADMIN only: inspect any student's/user's personal roadmap tracking data
export async function GET(_request: Request, { params }: Context) {
  const { error } = await requireRole(["SUPER_ADMIN"]);
  if (error) return error;

  const { userId } = await params;
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
      learningGoal: true,
      createdAt: true,
      roadmapState: {
        select: {
          data: true,
          updatedAt: true,
        },
      },
    },
  });

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const state = (user.roadmapState?.data as unknown as RoadmapState) ?? null;
  const stats =
    state?.phases && state?.progress ? computeRoadmapStats(state) : null;

  return NextResponse.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
      learningGoal: user.learningGoal,
      createdAt: user.createdAt,
    },
    data: state,
    stats,
    updatedAt: user.roadmapState?.updatedAt ?? null,
  });
}
