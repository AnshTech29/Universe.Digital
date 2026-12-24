import type { NextFunction, Request, Response } from "express";
import { env } from "../config/env.js";

export function notFoundHandler(_req: Request, res: Response): void {
  res.status(404).json({ error: "API endpoint not found" });
}

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  console.error("Express API error:", err);

  const message = err instanceof Error ? err.message : "Internal server error";
  const isDbProtocolError =
    message.includes("must start with the protocol") ||
    message.includes("Environment variable not found: DATABASE_URL") ||
    !env.dbStatus.valid;

  if (isDbProtocolError) {
    res.status(503).json({
      error: "Supabase PostgreSQL connection is not configured yet.",
      details: env.dbStatus.reason || message,
      hint: "Set a valid postgresql:// Supabase Connection String in server/.env and run `npm run db:push && npm run db:seed`.",
    });
    return;
  }

  res.status(500).json({ error: message });
}
