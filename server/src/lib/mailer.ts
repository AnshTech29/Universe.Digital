import crypto from "node:crypto";
import { env } from "../config/env.js";

export interface EmailSendInput {
  to: string;
  subject: string;
  html: string;
  text: string;
  attachmentUrl?: string | null;
  attachmentName?: string | null;
}

export interface EmailSendResult {
  success: boolean;
  provider: "resend" | "sandbox";
  isSandbox: boolean;
  providerMessageId: string | null;
  error?: string;
}

export function isEmailLiveConfigured(): boolean {
  return Boolean(env.resendApiKey && env.emailFrom);
}

export async function sendEmailMessage(input: EmailSendInput): Promise<EmailSendResult> {
  const resendKey = env.resendApiKey;
  const from = env.emailFrom;

  if (resendKey) {
    try {
      const payload: Record<string, unknown> = {
        from,
        to: [input.to],
        subject: input.subject,
        html: input.html,
        text: input.text,
      };
      if (input.attachmentUrl && input.attachmentName) {
        payload.attachments = [
          {
            filename: input.attachmentName,
            path: input.attachmentUrl,
          },
        ];
      }

      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const err = await res.text();
        return {
          success: false,
          provider: "resend",
          isSandbox: false,
          providerMessageId: null,
          error: err,
        };
      }

      const data = (await res.json()) as { id: string };
      return {
        success: true,
        provider: "resend",
        isSandbox: false,
        providerMessageId: data.id,
      };
    } catch (error) {
      return {
        success: false,
        provider: "resend",
        isSandbox: false,
        providerMessageId: null,
        error: error instanceof Error ? error.message : "Email send failed",
      };
    }
  }

  return {
    success: true,
    provider: "sandbox",
    isSandbox: true,
    providerMessageId: `sbx_email_${crypto.randomBytes(6).toString("hex")}`,
  };
}
