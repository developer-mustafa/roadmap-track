import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/rbac";
import { computeRoadmapStats } from "@/lib/roadmap-stats";
import { ROLE_META } from "@/lib/role-info";
import { hashResetToken, resetIdentifier } from "@/lib/reset-token";
import { sendRoleUpdatedEmail, sendStaffInviteEmail } from "@/lib/mailer";
import type { RoadmapState } from "@/data/roadmap";

const updateUserSchema = z.object({
  userId: z.string().min(1),
  role: z.enum(["STUDENT", "TEACHER", "SUPER_ADMIN"]).optional(),
  isActive: z.boolean().optional(),
});

const inviteUserSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email(),
  role: z.enum(["STUDENT", "TEACHER", "SUPER_ADMIN"]),
  learningGoal: z.string().max(120).optional(),
});

function resolveAppOrigin(request: Request): string {
  return (
    process.env.NEXT_PUBLIC_APP_URL?.trim().replace(/\/+$/, "") ||
    new URL(request.url).origin
  );
}

// Strictly SUPER_ADMIN only
export async function GET() {
  const { error } = await requireRole(["SUPER_ADMIN"]);
  if (error) return error;

  const users = await prisma.user.findMany({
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
          updatedAt: true,
          data: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const formatted = users.map((u) => {
    const raw = u.roadmapState?.data as unknown as RoadmapState | undefined;
    const hasState = Boolean(raw?.phases && raw?.progress);
    const stats = hasState ? computeRoadmapStats(raw!) : null;
    return {
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      isActive: u.isActive,
      learningGoal: u.learningGoal,
      createdAt: u.createdAt,
      progressSummary: stats
        ? {
            percent: stats.percent,
            completed: stats.completed,
            inProgress: stats.inProgress,
            totalTopics: stats.totalTopics,
            doneSkills: stats.doneSkills,
            totalSkills: stats.totalSkills,
            loggedHours: stats.loggedHours,
            journalCount: raw?.journal?.length ?? 0,
            updatedAt: u.roadmapState?.updatedAt ?? null,
          }
        : null,
    };
  });

  return NextResponse.json({ users: formatted });
}

// Invite a new staff member (TEACHER / SUPER_ADMIN) or STUDENT via Resend email
export async function POST(request: Request) {
  const { error, session } = await requireRole(["SUPER_ADMIN"]);
  if (error || !session) return error!;

  const body = await request.json();
  const parsed = inviteUserSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Valid name, email, and role are required." },
      { status: 400 }
    );
  }

  const email = parsed.data.email.toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json(
      { error: "An account with this email already exists." },
      { status: 409 }
    );
  }

  const user = await prisma.user.create({
    data: {
      name: parsed.data.name.trim(),
      email,
      role: parsed.data.role,
      isActive: true,
      learningGoal:
        parsed.data.learningGoal?.trim() || "Full-Stack Next.js Developer",
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
      learningGoal: true,
      createdAt: true,
    },
  });

  const identifier = resetIdentifier(email);
  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashResetToken(rawToken);
  const expires = new Date(Date.now() + 24 * 60 * 60 * 1000);

  await prisma.$transaction([
    prisma.verificationToken.deleteMany({ where: { identifier } }),
    prisma.verificationToken.create({
      data: { identifier, token: tokenHash, expires },
    }),
  ]);

  const origin = resolveAppOrigin(request);
  const setupUrl = `${origin}/reset-password?token=${rawToken}&email=${encodeURIComponent(
    email
  )}`;

  let emailSent = false;
  let emailWarning: string | undefined;
  try {
    const mailResult = await sendStaffInviteEmail({
      to: email,
      name: user.name || email,
      roleLabel: ROLE_META[user.role].label,
      invitedBy: session.user.name || session.user.email || "Super Admin",
      setupUrl,
    });
    emailSent = mailResult.delivered;
  } catch (err) {
    emailWarning =
      err instanceof Error ? err.message : "Email delivery failed (account still created).";
  }

  return NextResponse.json(
    {
      user: { ...user, progressSummary: null },
      emailSent,
      emailWarning,
    },
    { status: 201 }
  );
}

export async function PATCH(request: Request) {
  const { error, session } = await requireRole(["SUPER_ADMIN"]);
  if (error || !session) return error!;

  const body = await request.json();
  const parsed = updateUserSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid user update payload" }, { status: 400 });
  }

  if (parsed.data.userId === session.user.id) {
    return NextResponse.json(
      { error: "You cannot modify your own role or suspend yourself." },
      { status: 400 }
    );
  }

  const updated = await prisma.user.update({
    where: { id: parsed.data.userId },
    data: {
      ...(parsed.data.role ? { role: parsed.data.role } : {}),
      ...(typeof parsed.data.isActive === "boolean" ? { isActive: parsed.data.isActive } : {}),
    },
    select: { id: true, name: true, email: true, role: true, isActive: true },
  });

  const origin = resolveAppOrigin(request);
  sendRoleUpdatedEmail({
    to: updated.email,
    name: updated.name,
    roleLabel: ROLE_META[updated.role].label,
    isActive: updated.isActive,
    updatedBy: session.user.name || session.user.email || "Super Admin",
    loginUrl: `${origin}/login`,
  }).catch((err) => {
    console.warn("Non-blocking role-update email failed:", err);
  });

  return NextResponse.json({ user: updated });
}
