import "server-only";
import nodemailer from "nodemailer";

export interface SmtpSettings {
  host: string;
  port: number;
  secure: boolean;
  auth: {
    user: string;
    pass: string;
  };
  from: string;
}

export function getSmtpSettings(): SmtpSettings | null {
  const host = (process.env.EMAIL_SERVER_HOST || process.env.SMTP_HOST)?.trim();
  const user = (process.env.EMAIL_SERVER_USER || process.env.SMTP_USER)?.trim();
  const pass = (process.env.EMAIL_SERVER_PASSWORD || process.env.SMTP_PASS)?.trim();
  if (!host || !user || !pass) return null;

  const port = Number(process.env.EMAIL_SERVER_PORT || process.env.SMTP_PORT || 465);
  const secure =
    process.env.SMTP_SECURE === "true" ||
    (process.env.SMTP_SECURE !== "false" && port === 465);
  const from =
    (process.env.EMAIL_FROM || process.env.SMTP_FROM)?.trim() ||
    "onboarding@resend.dev";

  return { host, port, secure, auth: { user, pass }, from };
}

export interface MailResult {
  delivered: boolean;
  messageId?: string;
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

interface EmailTemplateInput {
  title: string;
  greeting: string;
  bodyHtml: string;
  ctaLabel?: string;
  ctaUrl?: string;
  footerNote: string;
}

function renderEmailTemplate({
  title,
  greeting,
  bodyHtml,
  ctaLabel,
  ctaUrl,
  footerNote,
}: EmailTemplateInput): string {
  const safeTitle = escapeHtml(title);
  const safeGreeting = escapeHtml(greeting);
  const safeFooter = escapeHtml(footerNote);
  const safeUrl = ctaUrl ? escapeHtml(ctaUrl) : null;
  const safeCta = ctaLabel ? escapeHtml(ctaLabel) : null;

  return `
    <div style="font-family:Inter,Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;background:#f8fafc;color:#0f172a;">
      <div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden;">
        <div style="background:linear-gradient(135deg,#4f46e5,#7c3aed);padding:18px 24px;color:#ffffff;">
          <div style="font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;opacity:0.9;">DevPath Learning Platform</div>
          <h2 style="margin:4px 0 0;font-size:20px;font-weight:700;color:#ffffff;">${safeTitle}</h2>
        </div>
        <div style="padding:24px;">
          <p style="margin:0 0 12px;font-size:14px;color:#0f172a;font-weight:600;">${safeGreeting}</p>
          <div style="font-size:14px;color:#475569;line-height:1.6;">${bodyHtml}</div>
          ${safeUrl && safeCta
      ? `<p style="margin:22px 0;">
                   <a href="${safeUrl}" style="display:inline-block;background:#4f46e5;color:#ffffff;text-decoration:none;font-weight:600;font-size:14px;padding:12px 22px;border-radius:10px;">
                     ${safeCta}
                   </a>
                 </p>
                 <p style="margin:0;font-size:12px;color:#64748b;word-break:break-all;">
                   Direct link: ${safeUrl}
                 </p>`
      : ""
    }
          <hr style="border:none;border-top:1px solid #e2e8f0;margin:20px 0;" />
          <p style="margin:0;font-size:12px;color:#94a3b8;">${safeFooter}</p>
        </div>
      </div>
    </div>
  `;
}

export async function sendMail({
  to,
  subject,
  text,
  html,
  devLogUrl,
}: {
  to: string;
  subject: string;
  text: string;
  html: string;
  devLogUrl?: string;
}): Promise<MailResult> {
  const smtp = getSmtpSettings();
  if (smtp) {
    const transporter = nodemailer.createTransport({
      host: smtp.host,
      port: smtp.port,
      secure: smtp.secure,
      auth: smtp.auth,
    });
    const info = await transporter.sendMail({
      from: smtp.from,
      to,
      subject,
      text,
      html,
    });
    return { delivered: true, messageId: info.messageId };
  }

  if (process.env.NODE_ENV !== "production") {
    console.info(`[DevPath Mailer] SMTP not configured. Email to ${to}: ${subject}${devLogUrl ? ` -> ${devLogUrl}` : ""}`);
    return { delivered: false };
  }

  throw new Error(
    "SMTP configuration (EMAIL_SERVER_HOST, EMAIL_SERVER_USER, EMAIL_SERVER_PASSWORD) is required in production."
  );
}

export async function sendPasswordResetEmail({
  to,
  name,
  resetUrl,
}: {
  to: string;
  name?: string | null;
  resetUrl: string;
}): Promise<MailResult> {
  const display = name?.trim() || "there";
  return sendMail({
    to,
    subject: "Reset your DevPath password",
    devLogUrl: resetUrl,
    text: [
      `Hi ${display},`,
      "",
      "We received a request to reset your DevPath password.",
      `Reset your password using this link (expires in 30 minutes): ${resetUrl}`,
      "",
      "If you didn't request this, you can safely ignore this email.",
    ].join("\n"),
    html: renderEmailTemplate({
      title: "Password Reset Request",
      greeting: `Hi ${display},`,
      bodyHtml:
        "We received a request to reset your DevPath account password. This link expires in <strong>30 minutes</strong>.",
      ctaLabel: "Reset Password",
      ctaUrl: resetUrl,
      footerNote: "If you did not request a password reset, you can safely ignore this email.",
    }),
  });
}

export async function sendMagicLinkEmail({
  to,
  url,
}: {
  to: string;
  url: string;
}): Promise<MailResult> {
  return sendMail({
    to,
    subject: "Your DevPath sign-in link",
    devLogUrl: url,
    text: [
      "Sign in to DevPath using this one-time magic link:",
      url,
      "",
      "If you didn't request this link, you can safely ignore this email.",
    ].join("\n"),
    html: renderEmailTemplate({
      title: "Sign in to DevPath",
      greeting: "Hi there,",
      bodyHtml:
        "Click the button below to sign in to your DevPath account instantly without a password.",
      ctaLabel: "Sign In to DevPath",
      ctaUrl: url,
      footerNote: "This one-time link expires automatically. If you didn't request it, ignore this email.",
    }),
  });
}

export async function sendWelcomeEmail({
  to,
  name,
  loginUrl,
}: {
  to: string;
  name: string;
  loginUrl: string;
}): Promise<MailResult> {
  return sendMail({
    to,
    subject: "Welcome to DevPath",
    text: `Welcome ${name}! Your DevPath learning account is ready. Sign in at ${loginUrl}`,
    html: renderEmailTemplate({
      title: "Welcome to DevPath",
      greeting: `Welcome, ${name}!`,
      bodyHtml:
        "Your DevPath roadmap account is ready. Track your web development milestones, follow live class teaching updates, and build your project portfolio.",
      ctaLabel: "Open DevPath",
      ctaUrl: loginUrl,
      footerNote: "Sent via DevPath using Resend SMTP.",
    }),
  });
}

export async function sendStaffInviteEmail({
  to,
  name,
  roleLabel,
  invitedBy,
  setupUrl,
}: {
  to: string;
  name: string;
  roleLabel: string;
  invitedBy: string;
  setupUrl: string;
}): Promise<MailResult> {
  return sendMail({
    to,
    subject: `You're invited to DevPath as ${roleLabel}`,
    devLogUrl: setupUrl,
    text: [
      `Hi ${name},`,
      "",
      `${invitedBy} invited you to DevPath with the role: ${roleLabel}.`,
      `Set your password and activate your access (link expires in 24 hours): ${setupUrl}`,
    ].join("\n"),
    html: renderEmailTemplate({
      title: `Invitation: ${roleLabel}`,
      greeting: `Hi ${name},`,
      bodyHtml: `<strong>${escapeHtml(invitedBy)}</strong> invited you to DevPath as a <strong>${escapeHtml(
        roleLabel
      )}</strong>. Click below to set your password and get started (link expires in 24 hours).`,
      ctaLabel: "Set Password & Join DevPath",
      ctaUrl: setupUrl,
      footerNote: "If you weren't expecting this invitation, you can ignore this email.",
    }),
  });
}

export async function sendRoleUpdatedEmail({
  to,
  name,
  roleLabel,
  isActive,
  updatedBy,
  loginUrl,
}: {
  to: string;
  name?: string | null;
  roleLabel: string;
  isActive: boolean;
  updatedBy: string;
  loginUrl: string;
}): Promise<MailResult> {
  const display = name?.trim() || to;
  const statusText = isActive ? "Active" : "Suspended";
  return sendMail({
    to,
    subject: `Your DevPath account was updated (${roleLabel})`,
    text: `Hi ${display}, ${updatedBy} updated your DevPath account. Role: ${roleLabel}. Status: ${statusText}. Sign in at ${loginUrl}`,
    html: renderEmailTemplate({
      title: "Account Permissions Updated",
      greeting: `Hi ${display},`,
      bodyHtml: `<strong>${escapeHtml(updatedBy)}</strong> updated your DevPath account:<br/><br/>• <strong>Role:</strong> ${escapeHtml(
        roleLabel
      )}<br/>• <strong>Status:</strong> ${statusText}`,
      ctaLabel: isActive ? "Open DevPath" : undefined,
      ctaUrl: isActive ? loginUrl : undefined,
      footerNote: "Sent automatically by DevPath Admin Controls.",
    }),
  });
}

export async function sendTestEmail({
  to,
  requestedBy,
}: {
  to: string;
  requestedBy: string;
}): Promise<MailResult> {
  return sendMail({
    to,
    subject: "DevPath Resend SMTP Test Successful",
    text: `Resend SMTP is working for DevPath. Triggered by ${requestedBy} at ${new Date().toISOString()}.`,
    html: renderEmailTemplate({
      title: "Resend Email Test Passed",
      greeting: "Resend SMTP is connected!",
      bodyHtml: `This test email confirms your DevPath Resend integration is configured and delivering emails cleanly.<br/><br/>Triggered by: <strong>${escapeHtml(
        requestedBy
      )}</strong>`,
      footerNote: "DevPath Admin Email Diagnostics",
    }),
  });
}
