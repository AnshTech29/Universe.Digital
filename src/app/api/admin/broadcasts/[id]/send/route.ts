import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth/session";
import { prisma } from "@/lib/database/prisma";
import { sendEmailMessage } from "@/lib/email/mailer";
import { sendWhatsAppMessage } from "@/lib/whatsapp/client";

export async function POST(_req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const admin = await requireAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const campaign = await prisma.broadcastCampaign.findUnique({ where: { id } });
  if (!campaign) {
    return NextResponse.json({ error: "Campaign not found" }, { status: 404 });
  }

  // Filter strictly to opted-in customers for compliance
  const segmentFilter =
    campaign.targetSegment !== "all_opted_in" && campaign.targetSegment !== "previous_customers"
      ? { segment: campaign.targetSegment }
      : {};

  const recipients = await prisma.user.findMany({
    where: {
      role: "CUSTOMER",
      ...segmentFilter,
      ...(campaign.channel === "EMAIL"
        ? { emailOptIn: true }
        : { whatsappOptIn: true, phone: { not: null } }),
      ...(campaign.targetSegment === "previous_customers"
        ? { orders: { some: {} } }
        : {}),
    },
  });

  if (recipients.length === 0) {
    return NextResponse.json(
      { error: "No opted-in recipients match the selected channel and segment." },
      { status: 400 }
    );
  }

  await prisma.broadcastCampaign.update({
    where: { id: campaign.id },
    data: { status: "SENDING", totalRecipients: recipients.length },
  });

  let sentCount = 0;
  let failedCount = 0;
  let usedSandbox = false;

  for (const r of recipients) {
    const contact = campaign.channel === "EMAIL" ? r.email : r.phone || "";
    if (!contact) {
      failedCount += 1;
      continue;
    }

    const personalizedText = campaign.message.replace(/\{\{name\}\}/gi, r.name);

    if (campaign.channel === "EMAIL") {
      const html = `
        <div style="font-family:Inter,Arial,sans-serif;max-width:600px;margin:0 auto;background:#090909;color:#ffffff;padding:28px;border-radius:12px;border:1px solid #292929;">
          <h2 style="color:#FF6A00;margin-top:0;">${campaign.subject || campaign.name}</h2>
          <p style="color:#e4e4e7;line-height:1.6;">Hi ${r.name},</p>
          <p style="color:#e4e4e7;line-height:1.6;">${personalizedText.replace(/\n/g, "<br/>")}</p>
          ${campaign.attachmentUrl && campaign.attachmentType === "IMAGE" ? `<img src="${campaign.attachmentUrl}" alt="Campaign Banner" style="max-width:100%;border-radius:8px;margin-top:16px;" />` : ""}
          <hr style="border-color:#292929;margin:24px 0;" />
          <p style="font-size:12px;color:#a1a1aa;">ASUS Premium Store - UNIVERSE (Universe.Digital) · Bhayandar West · +91 97697 77115</p>
        </div>
      `;
      const result = await sendEmailMessage({
        to: r.email,
        subject: campaign.subject || campaign.name,
        html,
        text: personalizedText,
        attachmentUrl: campaign.attachmentUrl,
        attachmentName: campaign.attachmentName,
      });

      if (result.isSandbox) usedSandbox = true;
      if (result.success) sentCount += 1;
      else failedCount += 1;

      await prisma.broadcastRecipient.create({
        data: {
          campaignId: campaign.id,
          customerId: r.id,
          recipientName: r.name,
          recipientContact: r.email,
          deliveryStatus: result.success ? (result.isSandbox ? "SENT_SANDBOX" : "SENT") : "FAILED",
          providerMessageId: result.providerMessageId,
          errorMessage: result.error || null,
          sentAt: new Date(),
        },
      });
    } else {
      const result = await sendWhatsAppMessage({
        toPhone: contact,
        message: personalizedText,
        templateName: campaign.templateName,
        attachmentUrl: campaign.attachmentUrl,
        attachmentType: campaign.attachmentType,
      });

      if (result.isSandbox) usedSandbox = true;
      if (result.success) sentCount += 1;
      else failedCount += 1;

      await prisma.broadcastRecipient.create({
        data: {
          campaignId: campaign.id,
          customerId: r.id,
          recipientName: r.name,
          recipientContact: contact,
          deliveryStatus: result.success ? (result.isSandbox ? "SENT_SANDBOX" : "SENT") : "FAILED",
          providerMessageId: result.providerMessageId,
          errorMessage: result.error || null,
          sentAt: new Date(),
        },
      });
    }
  }

  const finalStatus =
    failedCount === recipients.length
      ? "FAILED"
      : failedCount > 0
      ? "PARTIAL"
      : usedSandbox
      ? "COMPLETED_SANDBOX"
      : "COMPLETED";

  const updated = await prisma.broadcastCampaign.update({
    where: { id: campaign.id },
    data: {
      status: finalStatus,
      sentAt: new Date(),
      sentCount,
      deliveredCount: usedSandbox ? 0 : sentCount,
      failedCount,
    },
    include: { recipients: true },
  });

  return NextResponse.json({ campaign: updated, isSandbox: usedSandbox });
}
