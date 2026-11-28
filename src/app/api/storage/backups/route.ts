import { NextResponse } from "next/server";
import { requireRole } from "@/lib/rbac";
import { storage, userBackupPrefix } from "@/lib/storage";

const ALL_ROLES = ["STUDENT", "TEACHER", "SUPER_ADMIN"] as const;

export async function GET(request: Request) {
  const { error, session } = await requireRole([...ALL_ROLES]);
  if (error || !session) return error!;

  const prefix = userBackupPrefix(session.user.id);
  const { searchParams } = new URL(request.url);
  const key = searchParams.get("key");

  if (key) {
    if (!key.startsWith(prefix)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    try {
      const [file, signedUrl] = await Promise.all([
        storage.download(key),
        storage.url(key, { expiresIn: 3600 }),
      ]);
      const data = JSON.parse(await file.text());
      return NextResponse.json({ key, data, url: signedUrl });
    } catch (err) {
      console.error("Download snapshot error:", err);
      return NextResponse.json({ error: "Failed to load snapshot" }, { status: 404 });
    }
  }

  try {
    const items = [];
    for await (const item of storage.listAll({ prefix, limit: 25 })) {
      items.push(item);
      if (items.length >= 25) break;
    }
    items.sort((a, b) => b.key.localeCompare(a.key));

    const snapshots = await Promise.all(
      items.map(async (item) => ({
        key: item.key,
        name: item.key.slice(prefix.length),
        size: item.size,
        contentType: item.contentType,
        url: await storage.url(item.key, { expiresIn: 3600 }),
      }))
    );

    return NextResponse.json({ snapshots });
  } catch (err) {
    console.error("List snapshots error:", err);
    return NextResponse.json({ error: "Failed to list snapshots" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const { error, session } = await requireRole([...ALL_ROLES]);
  if (error || !session) return error!;

  try {
    const body = await request.json();
    if (!body?.data || !Array.isArray(body.data.phases)) {
      return NextResponse.json({ error: "Invalid roadmap snapshot payload" }, { status: 400 });
    }

    const prefix = userBackupPrefix(session.user.id);
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    const key = `${prefix}roadmap-${stamp}.json`;
    const payload = JSON.stringify(body.data, null, 2);

    const uploaded = await storage.upload(key, payload, {
      contentType: "application/json",
    });
    const url = await storage.url(key, { expiresIn: 3600 });

    return NextResponse.json(
      {
        snapshot: {
          key: uploaded.key,
          name: uploaded.key.slice(prefix.length),
          size: uploaded.size,
          contentType: uploaded.contentType,
          url,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Upload snapshot error:", err);
    return NextResponse.json({ error: "Failed to save snapshot" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const { error, session } = await requireRole([...ALL_ROLES]);
  if (error || !session) return error!;

  const prefix = userBackupPrefix(session.user.id);
  const { searchParams } = new URL(request.url);
  const key = searchParams.get("key");

  if (!key || !key.startsWith(prefix)) {
    return NextResponse.json({ error: "Invalid or forbidden snapshot key" }, { status: 400 });
  }

  try {
    await storage.delete(key);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Delete snapshot error:", err);
    return NextResponse.json({ error: "Failed to delete snapshot" }, { status: 500 });
  }
}
