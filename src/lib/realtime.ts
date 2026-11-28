import "server-only";
import { createRealtime, rawSql } from "@neon/realtime/server";
import type { RoadmapState } from "@/data/roadmap";

function getDatabaseName(): string {
  const url = process.env.DATABASE_URL;
  if (!url) return "neondb";
  try {
    const pathname = new URL(url).pathname.replace(/^\/+/, "");
    return pathname || "neondb";
  } catch {
    return "neondb";
  }
}

export interface RoadmapRecordRow {
  id: string;
  userId: string;
  data: RoadmapState | string;
  updatedAt: Date | string;
}

export interface GlobalRoadmapRow {
  id: string;
  phases: unknown;
  teaching: unknown;
  updatedAt: Date | string;
}

export const realtime = createRealtime({
  secret: process.env.NEON_REALTIME_SECRET!,
  db: getDatabaseName(),
  debugMode: process.env.NODE_ENV !== "production",
});

export function userRoadmapQuery(userId: string) {
  return rawSql<RoadmapRecordRow>(
    `SELECT id, "userId", data, "updatedAt" FROM "RoadmapRecord" WHERE "userId" = $1 LIMIT 1`,
    [userId]
  );
}

export function globalRoadmapQuery() {
  return rawSql<GlobalRoadmapRow>(
    `SELECT id, phases, teaching, "updatedAt" FROM "GlobalRoadmap" WHERE id = $1 LIMIT 1`,
    ["default"]
  );
}
