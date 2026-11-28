import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/**
 * Lightweight unauthenticated health probe used by CI/CD smoke tests and monitors.
 */
export async function GET() {
  return NextResponse.json(
    {
      ok: true,
      service: "devpath-webdev-roadmap",
      timestamp: new Date().toISOString(),
    },
    { status: 200 }
  );
}
