import { Router } from "express";
import { env } from "../config/env.js";
import { getHealthHistory, getKeepAliveTargetUrl } from "../lib/keepAlive.js";
import { prisma } from "../lib/prisma.js";
import { isSupabaseStorageConfigured } from "../lib/supabase.js";

const router = Router();

router.get("/health", async (_req, res) => {
  const supabaseConfigured = Boolean(env.supabaseUrl && env.supabaseAnonKey);
  const uptimeSeconds = Math.floor(process.uptime());
  const history = getHealthHistory();

  if (!env.dbStatus.valid) {
    res.status(200).json({
      ok: false,
      service: "universe-digital-server",
      uptimeSeconds,
      keepAliveTarget: getKeepAliveTargetUrl(),
      lastKeepAlive: history[0] ?? null,
      supabaseUrl: env.supabaseUrl || null,
      supabaseKeyConnected: supabaseConfigured,
      database: "fallback_dummy_catalog",
      reason: env.dbStatus.reason,
      supabaseStorage: isSupabaseStorageConfigured(),
    });
    return;
  }

  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({
      ok: true,
      service: "universe-digital-server",
      uptimeSeconds,
      keepAliveTarget: getKeepAliveTargetUrl(),
      lastKeepAlive: history[0] ?? null,
      supabaseUrl: env.supabaseUrl || null,
      supabaseKeyConnected: supabaseConfigured,
      database: "supabase_postgresql_connected",
      supabaseStorage: isSupabaseStorageConfigured(),
    });
  } catch (err) {
    const reason = err instanceof Error ? err.message : "Database ping failed";
    const isIpv6DirectHost = env.databaseUrl.includes("db.") && env.databaseUrl.includes(".supabase.co");
    res.status(200).json({
      ok: false,
      service: "universe-digital-server",
      uptimeSeconds,
      keepAliveTarget: getKeepAliveTargetUrl(),
      lastKeepAlive: history[0] ?? null,
      supabaseUrl: env.supabaseUrl || null,
      supabaseKeyConnected: supabaseConfigured,
      database: "connection_failed",
      reason,
      hint: isIpv6DirectHost
        ? "Render requires IPv4. Use Supabase Session Pooler or Transaction Pooler URL (aws-0-<region>.pooler.supabase.com) instead of db.<ref>.supabase.co."
        : undefined,
      supabaseStorage: isSupabaseStorageConfigured(),
    });
  }
});

router.get("/health/history", (_req, res) => {
  res.json({
    uptimeSeconds: Math.floor(process.uptime()),
    intervalMs: env.keepAliveIntervalMs,
    targetUrl: getKeepAliveTargetUrl(),
    checks: getHealthHistory(),
  });
});

export default router;
