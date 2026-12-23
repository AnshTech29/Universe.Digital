import crypto from "node:crypto";

export interface WhatsAppSendInput {
  toPhone: string;
  message: string;
  templateName?: string | null;
  attachmentUrl?: string | null;
  attachmentType?: string | null;
}

export interface WhatsAppSendResult {
  success: boolean;
  provider: "whatsapp_cloud_api" | "sandbox";
  isSandbox: boolean;
  providerMessageId: string | null;
  error?: string;
}

export function isWhatsAppLiveConfigured(): boolean {
  return Boolean(process.env.WHATSAPP_PHONE_NUMBER_ID && process.env.WHATSAPP_ACCESS_TOKEN);
}

function normalizeIndianPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

export async function sendWhatsAppMessage(input: WhatsAppSendInput): Promise<WhatsAppSendResult> {
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const accessToken = process.env.WHATSAPP_ACCESS_TOKEN;
  const apiVersion = process.env.WHATSAPP_API_VERSION || "v21.0";
  const to = normalizeIndianPhone(input.toPhone);

  if (phoneNumberId && accessToken) {
    try {
      const body: Record<string, unknown> = input.templateName
        ? {
            messaging_product: "whatsapp",
            to,
            type: "template",
            template: {
              name: input.templateName,
              language: { code: "en" },
            },
          }
        : {
            messaging_product: "whatsapp",
            to,
            type: "text",
            text: { body: input.message },
          };

      const res = await fetch(`https://graph.facebook.com/${apiVersion}/${phoneNumberId}/messages`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const err = await res.text();
        return {
          success: false,
          provider: "whatsapp_cloud_api",
          isSandbox: false,
          providerMessageId: null,
          error: err,
        };
      }

      const data = (await res.json()) as { messages?: Array<{ id: string }> };
      return {
        success: true,
        provider: "whatsapp_cloud_api",
        isSandbox: false,
        providerMessageId: data.messages?.[0]?.id ?? null,
      };
    } catch (error) {
      return {
        success: false,
        provider: "whatsapp_cloud_api",
        isSandbox: false,
        providerMessageId: null,
        error: error instanceof Error ? error.message : "WhatsApp API request failed",
      };
    }
  }

  return {
    success: true,
    provider: "sandbox",
    isSandbox: true,
    providerMessageId: `sbx_wa_${crypto.randomBytes(6).toString("hex")}`,
  };
}
