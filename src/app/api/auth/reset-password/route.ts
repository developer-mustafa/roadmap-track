import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { hashResetToken, resetIdentifier } from "@/lib/reset-token";

const resetSchema = z.object({
  email: z.string().email(),
  token: z.string().min(16),
  password: z.string().min(8).max(128),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = resetSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Valid email, reset token, and 8+ character password are required." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const identifier = resetIdentifier(email);
    const tokenHash = hashResetToken(parsed.data.token);

    const record = await prisma.verificationToken.findUnique({
      where: {
        identifier_token: {
          identifier,
          token: tokenHash,
        },
      },
    });

    if (!record || record.expires <= new Date()) {
      if (record) {
        await prisma.verificationToken
          .delete({ where: { identifier_token: { identifier, token: tokenHash } } })
          .catch(() => { });
      }
      return NextResponse.json(
        { error: "This password reset link is invalid or has expired." },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, isActive: true },
    });

    if (!user || !user.isActive) {
      return NextResponse.json(
        { error: "Account not found or suspended." },
        { status: 400 }
      );
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 12);

    await prisma.$transaction([
      prisma.user.update({
        where: { id: user.id },
        data: { passwordHash },
      }),
      prisma.verificationToken.deleteMany({
        where: { identifier },
      }),
    ]);

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Reset password error:", err);
    return NextResponse.json(
      { error: "Could not reset password." },
      { status: 500 }
    );
  }
}
