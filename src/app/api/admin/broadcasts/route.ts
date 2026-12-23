import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminSession } from "@/lib/auth/session";
import { prisma } from "@/lib/database/prisma";
import { isEmailLiveConfigured } from "@/lib/email/mailer";
import { isWhatsAppLiveConfigured } from "@/lib/whatsapp/client";

export async function GET() {
  const admin = await requireAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const campaigns = await prisma.broadcastCampaign.findMany({
    include: {
      recipients: {
        orderBy: { sentAt: "desc" },
        take: 25,
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const optedInCounts = {
    email: await prisma.user.count({ where: { role: "CUSTOMER", emailOptIn: true } }),
    whatsapp: await prisma.user.count({ where: { role: "CUSTOMER", whatsappOptIn: true, phone: { not: null } } }),
  };

  return NextResponse.json({
    campaigns,
    optedInCounts,
    providerStatus: {
      emailLive: isEmailLiveConfigured(),
      whatsappLive: isWhatsAppLiveConfigured(),
    },
  });
}

const createSchema = z.object({
  name: z.string().min(2),
  channel: z.enum(["EMAIL", "WHATSAPP"]),
  templateName: z.string().optional(),
  subject: z.string().optional(),
  message: z.string().min(5),
  attachmentUrl: z.string().optional().nullable(),
  attachmentName: z.string().optional().nullable(),
  attachmentType: z.enum(["IMAGE", "PDF"]).optional().nullable(),
  targetSegment: z.string().default("all_opted_in"),
  scheduledAt: z.string().optional().nullable(),
});

export async function POST(req: NextRequest) {
  const admin = await requireAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid broadcast campaign fields", issues: parsed.error.flatten() }, { status: 400 });
  }

  const campaign = await prisma.broadcastCampaign.create({
    data: {
      name: parsed.data.name.trim(),
      channel: parsed.data.channel,
      templateName: parsed.data.templateName?.trim() || null,
      subject: parsed.data.subject?.trim() || parsed.data.name.trim(),
      message: parsed.data.message.trim(),
      attachmentUrl: parsed.data.attachmentUrl || null,
      attachmentName: parsed.data.attachmentName || null,
      attachmentType: parsed.data.attachmentType || null,
      targetSegment: parsed.data.targetSegment,
      status: parsed.data.scheduledAt ? "SCHEDULED" : "DRAFT",
      scheduledAt: parsed.data.scheduledAt ? new Date(parsed.data.scheduledAt) : null,
      createdById: admin.userId,
    },
  });

  return NextResponse.json({ campaign }, { status: 201 });
}
