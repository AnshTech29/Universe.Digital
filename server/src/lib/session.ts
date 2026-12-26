import crypto from "node:crypto";
import type { Request, Response } from "express";
import { env } from "../config/env.js";

export const SESSION_COOKIE_NAME = "ud_session";
export const GUEST_CART_COOKIE_NAME = "ud_guest_cart";

export interface SessionPayload {
  userId: string;
  email: string;
  name: string;
  role: "ADMIN" | "CUSTOMER";
  exp: number;
}

function getSecret(): string {
  const secret = env.sessionSecret;
  if (!secret || secret.length < 16) {
    if (env.isProduction) {
      throw new Error("SESSION_SECRET must be set to a strong secret in production.");
    }
    return "universe-digital-dev-fallback-secret-2026";
  }
  return secret;
}

const PERSISTENT_TTL_SECONDS = 60 * 60 * 24 * 365; // Persistent on device until explicit logout

export function signSessionToken(
  payload: Omit<SessionPayload, "exp">,
  ttlSeconds = PERSISTENT_TTL_SECONDS
): string {
  const fullPayload: SessionPayload = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };
  const encoded = Buffer.from(JSON.stringify(fullPayload)).toString("base64url");
  const sig = crypto.createHmac("sha256", getSecret()).update(encoded).digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string | undefined): SessionPayload | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto.createHmac("sha256", getSecret()).update(encoded).digest("base64url");

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as SessionPayload;
    if (!parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function getSessionFromRequest(req: Request): SessionPayload | null {
  const token = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
  return verifySessionToken(token);
}

export function setSessionCookie(res: Response, token: string): void {
  res.cookie(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: env.isProduction ? "none" : "lax",
    secure: env.isProduction,
    path: "/",
    maxAge: 1000 * 60 * 60 * 24 * 365,
  });
}

export function clearSessionCookie(res: Response): void {
  res.clearCookie(SESSION_COOKIE_NAME, {
    httpOnly: true,
    sameSite: env.isProduction ? "none" : "lax",
    secure: env.isProduction,
    path: "/",
  });
}
