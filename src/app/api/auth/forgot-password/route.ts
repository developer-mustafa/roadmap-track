import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { sendPasswordResetEmail } from "@/lib/mailer";
import { hashResetToken, resetIdentifier } from "@/lib/reset-token";

const forgotSchema = z.object({
  email: z.string().email(),
});

const RESET_TTL_MS = 30 * 60 * 1000;

function resolveOrigin(request: Request): string {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (configured) return configured.replace(/\/+$/, "");
  const reqOrigin = new URL(request.url).origin;
  return reqOrigin;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = forgotSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, name: true, email: true, isActive: true },
    });

    if (user && user.isActive) {
      const identifier = resetIdentifier(email);
      const rawToken = crypto.randomBytes(32).toString("hex");
      const tokenHash = hashResetToken(rawToken);
      const expires = new Date(Date.now() + RESET_TTL_MS);

      await prisma.$transaction([
        prisma.verificationToken.deleteMany({ where: { identifier } }),
        prisma.verificationToken.create({
          data: { identifier, token: tokenHash, expires },
        }),
      ]);

      const origin = resolveOrigin(request);
      const resetUrl = `${origin}/reset-password?token=${rawToken}&email=${encodeURIComponent(
        email
      )}`;

      await sendPasswordResetEmail({
        to: user.email,
        name: user.name,
        resetUrl,
      });
    }

    // Generic response prevents email enumeration
    return NextResponse.json({
      message:
        "If an active account exists for that email, a password reset link has been sent.",
    });
  } catch (err) {
    console.error("Forgot password error:", err);
    return NextResponse.json(
      { error: "Unable to process password reset request right now." },
      { status: 500 }
    );
  }
}
