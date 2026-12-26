import { createRequire } from "node:module";
import type { Response } from "express";
import type webpushType from "web-push";
import { env } from "../config/env.js";
import { prisma } from "./prisma.js";

const require = createRequire(import.meta.url);
const webpush = require("web-push") as typeof webpushType;

interface SseClient {
  id: string;
  userId: string;
  role: "ADMIN" | "CUSTOMER";
  res: Response;
}

const sseClients = new Map<string, SseClient>();
let vapidInitialized = false;
let cachedPublicKey: string | null = null;

export async function ensureVapidKeys(): Promise<{ publicKey: string; privateKey: string }> {
  if (vapidInitialized && cachedPublicKey && process.env.VAPID_PRIVATE_KEY) {
    return { publicKey: cachedPublicKey, privateKey: process.env.VAPID_PRIVATE_KEY };
  }

  const envPub = process.env.VAPID_PUBLIC_KEY;
  const envPriv = process.env.VAPID_PRIVATE_KEY;
  if (envPub && envPriv) {
    webpush.setVapidDetails("mailto:support@universe-digital.in", envPub, envPriv);
    cachedPublicKey = envPub;
    vapidInitialized = true;
    return { publicKey: envPub, privateKey: envPriv };
  }

  if (env.dbStatus.valid) {
    const existing = await prisma.siteSetting.findUnique({ where: { key: "vapid_keys" } });
    if (existing) {
      try {
        const parsed = JSON.parse(existing.valueJson) as { publicKey: string; privateKey: string };
        if (parsed.publicKey && parsed.privateKey) {
          webpush.setVapidDetails("mailto:support@universe-digital.in", parsed.publicKey, parsed.privateKey);
          cachedPublicKey = parsed.publicKey;
          process.env.VAPID_PRIVATE_KEY = parsed.privateKey;
          vapidInitialized = true;
          return parsed;
        }
      } catch {
        // regenerate below
      }
    }

    const keys = webpush.generateVAPIDKeys();
    await prisma.siteSetting.upsert({
      where: { key: "vapid_keys" },
      update: { valueJson: JSON.stringify(keys) },
      create: { key: "vapid_keys", valueJson: JSON.stringify(keys) },
    });
    webpush.setVapidDetails("mailto:support@universe-digital.in", keys.publicKey, keys.privateKey);
    cachedPublicKey = keys.publicKey;
    process.env.VAPID_PRIVATE_KEY = keys.privateKey;
    vapidInitialized = true;
    return keys;
  }

  const keys = webpush.generateVAPIDKeys();
  webpush.setVapidDetails("mailto:support@universe-digital.in", keys.publicKey, keys.privateKey);
  cachedPublicKey = keys.publicKey;
  process.env.VAPID_PRIVATE_KEY = keys.privateKey;
  vapidInitialized = true;
  return keys;
}

export function registerSseClient(client: SseClient): () => void {
  sseClients.set(client.id, client);
  return () => {
    sseClients.delete(client.id);
  };
}

function emitSseToTarget(target: { role?: "ADMIN"; userId?: string }, payload: unknown) {
  const data = `event: notification\ndata: ${JSON.stringify(payload)}\n\n`;
  for (const client of sseClients.values()) {
    if (target.role === "ADMIN" && client.role === "ADMIN") {
      client.res.write(data);
    } else if (target.userId && client.userId === target.userId) {
      client.res.write(data);
    }
  }
}

async function sendWebPushToSubscriptions(
  where: { role?: string; userId?: string },
  payload: { title: string; message: string; linkUrl?: string; type?: string }
) {
  if (!env.dbStatus.valid) return;
  try {
    await ensureVapidKeys();
    const subs = await prisma.pushSubscription.findMany({ where });
    if (subs.length === 0) return;

    const body = JSON.stringify({
      title: payload.title,
      body: payload.message,
      url: payload.linkUrl || "/",
      type: payload.type || "SYSTEM",
      tag: `ud-${payload.type || "notice"}-${Date.now()}`,
    });

    await Promise.all(
      subs.map(async (sub) => {
        try {
          await webpush.sendNotification(
            {
              endpoint: sub.endpoint,
              keys: { p256dh: sub.p256dh, auth: sub.auth },
            },
            body
          );
        } catch (err: unknown) {
          const statusCode = (err as { statusCode?: number })?.statusCode;
          if (statusCode === 404 || statusCode === 410) {
            await prisma.pushSubscription.delete({ where: { id: sub.id } }).catch(() => {});
          }
        }
      })
    );
  } catch (err) {
    console.error("Web Push dispatch warning:", err);
  }
}

export async function notifyAdmins(input: {
  type: "ORDER" | "SELL_REQUEST" | "LOW_STOCK" | "SERVICE_BOOKING" | "QUOTE" | "SYSTEM";
  title: string;
  message: string;
  linkUrl?: string;
}) {
  if (!env.dbStatus.valid) return;
  const created = await prisma.notification.create({
    data: {
      userId: null,
      type: input.type,
      title: input.title,
      message: input.message,
      linkUrl: input.linkUrl || "/admin/dashboard",
    },
  });

  emitSseToTarget({ role: "ADMIN" }, created);
  void sendWebPushToSubscriptions({ role: "ADMIN" }, {
    title: input.title,
    message: input.message,
    linkUrl: input.linkUrl || "/admin/dashboard",
    type: input.type,
  });
}

export async function notifyCustomer(input: {
  userId?: string | null;
  type: "ORDER" | "SERVICE_BOOKING" | "SELL_REQUEST" | "SYSTEM";
  title: string;
  message: string;
  linkUrl?: string;
}) {
  if (!env.dbStatus.valid || !input.userId) return;
  const created = await prisma.notification.create({
    data: {
      userId: input.userId,
      type: input.type,
      title: input.title,
      message: input.message,
      linkUrl: input.linkUrl || "/account",
    },
  });

  emitSseToTarget({ userId: input.userId }, created);
  void sendWebPushToSubscriptions({ userId: input.userId }, {
    title: input.title,
    message: input.message,
    linkUrl: input.linkUrl || "/account",
    type: input.type,
  });
}
