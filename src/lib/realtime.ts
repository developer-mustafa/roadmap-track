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

let cachedRealtime: ReturnType<typeof createRealtime> | null = null;

/**
 * Lazily initializes the Neon Realtime capability issuer so build-time page data
 * collection in CI/previews does not fail when NEON_REALTIME_SECRET is absent.
 */
export function getRealtime() {
  if (!cachedRealtime) {
    const secret = process.env.NEON_REALTIME_SECRET?.trim();
    if (!secret) {
      throw new Error("NEON_REALTIME_SECRET is not configured");
    }
    cachedRealtime = createRealtime({
      secret,
      db: getDatabaseName(),
      debugMode: process.env.NODE_ENV !== "production",
    });
  }
  return cachedRealtime;
}

export const realtime = {
  seal: (input: Parameters<ReturnType<typeof createRealtime>["seal"]>[0]) =>
    getRealtime().seal(input),
};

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
