import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/lib/rbac";
import { sendTestEmail } from "@/lib/mailer";

const testEmailSchema = z.object({
  to: z.string().email().optional(),
});

export async function POST(request: Request) {
  const { error, session } = await requireRole(["SUPER_ADMIN"]);
  if (error || !session) return error!;

  try {
    const body = await request.json().catch(() => ({}));
    const parsed = testEmailSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid recipient email." }, { status: 400 });
    }

    const recipient = parsed.data.to?.trim().toLowerCase() || session.user.email;
    if (!recipient) {
      return NextResponse.json({ error: "Recipient email is required." }, { status: 400 });
    }

    const result = await sendTestEmail({
      to: recipient,
      requestedBy: session.user.name || session.user.email || "Super Admin",
    });

    return NextResponse.json({
      ok: true,
      delivered: result.delivered,
      to: recipient,
      messageId: result.messageId ?? null,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to send test email via Resend.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
