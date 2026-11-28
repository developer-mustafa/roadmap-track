import { NextResponse } from "next/server";
import { requireRole } from "@/lib/rbac";
import { storage } from "@/lib/storage";

const MAX_BYTES = 10 * 1024 * 1024; // 10 MB
const ALL_ROLES = ["STUDENT", "TEACHER", "SUPER_ADMIN"] as const;

function sanitizeSegment(input: string): string {
  return input.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 80) || "file";
}

function userAttachmentsPrefix(userId: string): string {
  return `users/${userId}/attachments/`;
}

export async function GET(request: Request) {
  const { error, session } = await requireRole([...ALL_ROLES]);
  if (error || !session) return error!;

  const { searchParams } = new URL(request.url);
  const key = searchParams.get("key");
  if (!key || !key.includes("/attachments/")) {
    return NextResponse.json({ error: "Invalid attachment key" }, { status: 400 });
  }

  const isOwner = key.startsWith(userAttachmentsPrefix(session.user.id));
  const isSuperAdmin = session.user.role === "SUPER_ADMIN";
  if (!isOwner && !isSuperAdmin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const url = await storage.url(key, { expiresIn: 3600 });
    return NextResponse.json({ url });
  } catch (err) {
    console.error("Presign attachment error:", err);
    return NextResponse.json({ error: "Failed to generate download link" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const { error, session } = await requireRole([...ALL_ROLES]);
  if (error || !session) return error!;

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const topicId = String(formData.get("topicId") || "general");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "File is required" }, { status: 400 });
    }
    if (file.size === 0 || file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "File must be between 1 byte and 10 MB" },
        { status: 400 }
      );
    }

    const safeTopic = sanitizeSegment(topicId);
    const safeName = sanitizeSegment(file.name);
    const key = `${userAttachmentsPrefix(session.user.id)}${safeTopic}/${Date.now()}-${safeName}`;
    const buffer = new Uint8Array(await file.arrayBuffer());
    const contentType = file.type || "application/octet-stream";

    const uploaded = await storage.upload(key, buffer, { contentType });
    const url = await storage.url(key, { expiresIn: 3600 });

    return NextResponse.json(
      {
        attachment: {
          key: uploaded.key,
          name: file.name,
          size: uploaded.size,
          contentType: uploaded.contentType,
          uploadedAt: new Date().toISOString(),
        },
        url,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Upload attachment error:", err);
    return NextResponse.json({ error: "Failed to upload file" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const { error, session } = await requireRole([...ALL_ROLES]);
  if (error || !session) return error!;

  const { searchParams } = new URL(request.url);
  const key = searchParams.get("key");
  if (!key || !key.startsWith(userAttachmentsPrefix(session.user.id))) {
    return NextResponse.json({ error: "Forbidden or invalid key" }, { status: 403 });
  }

  try {
    await storage.delete(key);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Delete attachment error:", err);
    return NextResponse.json({ error: "Failed to delete attachment" }, { status: 500 });
  }
}
