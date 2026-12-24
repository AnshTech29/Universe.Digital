import type { NextFunction, Request, Response } from "express";
import { getSessionFromRequest, type SessionPayload } from "../lib/session.js";

declare global {
  namespace Express {
    interface Request {
      sessionUser?: SessionPayload | null;
    }
  }
}

export function attachSession(req: Request, _res: Response, next: NextFunction): void {
  req.sessionUser = getSessionFromRequest(req);
  next();
}

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const user = req.sessionUser ?? getSessionFromRequest(req);
  if (!user) {
    res.status(401).json({ error: "Authentication required" });
    return;
  }
  req.sessionUser = user;
  next();
}

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const user = req.sessionUser ?? getSessionFromRequest(req);
  if (!user || user.role !== "ADMIN") {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  req.sessionUser = user;
  next();
}
