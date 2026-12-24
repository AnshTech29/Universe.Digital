import { Router } from "express";
import { env } from "../config/env.js";
import { prisma } from "../lib/prisma.js";
import { isSupabaseStorageConfigured } from "../lib/supabase.js";

const router = Router();

router.get("/health", async (_req, res) => {
  const supabaseConfigured = Boolean(env.supabaseUrl && env.supabaseAnonKey);

  if (!env.dbStatus.valid) {
    res.status(200).json({
      ok: false,
      service: "universe-digital-server",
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
      supabaseUrl: env.supabaseUrl || null,
      supabaseKeyConnected: supabaseConfigured,
      database: "supabase_postgresql_connected",
      supabaseStorage: isSupabaseStorageConfigured(),
    });
  } catch (err) {
    res.status(503).json({
      ok: false,
      service: "universe-digital-server",
      supabaseUrl: env.supabaseUrl || null,
      supabaseKeyConnected: supabaseConfigured,
      database: "connection_failed",
      reason: err instanceof Error ? err.message : "Database ping failed",
      supabaseStorage: isSupabaseStorageConfigured(),
    });
  }
});

export default router;
