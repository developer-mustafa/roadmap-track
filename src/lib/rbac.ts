import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import type { AppRole } from "@/types/next-auth";

export async function requireRole(allowed: AppRole[]) {
  const session = await auth();
  if (!session?.user?.id) {
    return {
      error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
      session: null,
    };
  }
  if (session.user.isActive === false) {
    return {
      error: NextResponse.json({ error: "Account suspended" }, { status: 403 }),
      session: null,
    };
  }
  if (!allowed.includes(session.user.role)) {
    return {
      error: NextResponse.json({ error: "Forbidden: insufficient role" }, { status: 403 }),
      session: null,
    };
  }
  return { error: null, session };
}
