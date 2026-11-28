import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/rbac";
import { createInitialState, DEFAULT_PHASES } from "@/data/roadmap";
import { globalRoadmapQuery, realtime, userRoadmapQuery } from "@/lib/realtime";

export async function POST(request: Request) {
  const { error, session } = await requireRole(["STUDENT", "TEACHER", "SUPER_ADMIN"]);
  if (error || !session) return error!;

  try {
    const body = await request.json().catch(() => ({}));
    if (body?.scope === "global") {
      await prisma.globalRoadmap
        .upsert({
          where: { id: "default" },
          update: {},
          create: {
            id: "default",
            phases: DEFAULT_PHASES as unknown as object,
            teaching: {},
          },
          select: { id: true },
        })
        .catch((err: { code?: string }) => {
          if (err?.code !== "P2002") throw err;
        });

      const sealed = await realtime.seal({ query: globalRoadmapQuery() });
      return NextResponse.json(sealed, { headers: { "Cache-Control": "no-store" } });
    }

    await prisma.roadmapRecord
      .upsert({
        where: { userId: session.user.id },
        update: {},
        create: {
          userId: session.user.id,
          data: createInitialState() as unknown as object,
        },
        select: { id: true },
      })
      .catch(async (err: { code?: string }) => {
        if (err?.code !== "P2002") throw err;
      });

    const sealed = await realtime.seal({
      query: userRoadmapQuery(session.user.id),
    });

    return NextResponse.json(sealed, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (err) {
    console.error("Seal realtime roadmap query error:", err);
    return NextResponse.json(
      { error: "Failed to initialize realtime subscription" },
      { status: 500 }
    );
  }
}
