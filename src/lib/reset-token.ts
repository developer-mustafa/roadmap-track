import crypto from "node:crypto";

export function resetIdentifier(email: string): string {
  return `password-reset:${email.toLowerCase()}`;
}

export function hashResetToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}
