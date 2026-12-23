import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth/session";
import { prisma } from "@/lib/database/prisma";

export async function GET() {
  const settings = await prisma.siteSetting.findMany();
  const map: Record<string, unknown> = {};
  for (const s of settings) {
    try {
      map[s.key] = JSON.parse(s.valueJson);
    } catch {
      map[s.key] = s.valueJson;
    }
  }
  return NextResponse.json({ settings: map });
}

export async function POST(req: NextRequest) {
  const admin = await requireAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  if (!body.key) {
    return NextResponse.json({ error: "Setting key is required" }, { status: 400 });
  }

  const saved = await prisma.siteSetting.upsert({
    where: { key: body.key },
    update: { valueJson: JSON.stringify(body.value) },
    create: { key: body.key, valueJson: JSON.stringify(body.value) },
  });

  return NextResponse.json({ setting: saved });
}
