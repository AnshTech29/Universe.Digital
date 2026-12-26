import { env } from "../config/env.js";

export interface HealthLogEntry {
  timestamp: string;
  targetUrl: string;
  status: number | null;
  ok: boolean;
  database: string;
  latencyMs: number;
  error?: string;
}

const MAX_HISTORY = 30;
const healthHistory: HealthLogEntry[] = [];
let timer: ReturnType<typeof setInterval> | null = null;

export function getKeepAliveTargetUrl(): string {
  if (env.keepAliveUrl) return env.keepAliveUrl;
  if (env.renderExternalUrl) return `${env.renderExternalUrl}/api/health`;
  if (env.isProduction) return "https://universe-digital.onrender.com/api/health";
  return `http://127.0.0.1:${env.port}/api/health`;
}

export function getHealthHistory(): HealthLogEntry[] {
  return [...healthHistory];
}

async function pingUrl(url: string): Promise<{ status: number; ok: boolean; database: string; latencyMs: number }> {
  const startedAt = Date.now();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15_000);
  try {
    const res = await fetch(url, {
      method: "GET",
      headers: { "x-keep-alive": "universe-digital-health-checker" },
      signal: controller.signal,
    });
    const latencyMs = Date.now() - startedAt;
    let database = "unknown";
    let ok = res.ok;
    try {
      const data = (await res.json()) as { ok?: boolean; database?: string };
      if (typeof data.ok === "boolean") ok = data.ok;
      if (data.database) database = data.database;
    } catch {
      // non-JSON fallback
    }
    return { status: res.status, ok, database, latencyMs };
  } finally {
    clearTimeout(timeout);
  }
}

export async function runHealthPing(): Promise<HealthLogEntry> {
  const targetUrl = getKeepAliveTargetUrl();
  const localUrl = `http://127.0.0.1:${env.port}/api/health`;
  const timestamp = new Date().toISOString();

  try {
    const res = await pingUrl(targetUrl);
    const entry: HealthLogEntry = {
      timestamp,
      targetUrl,
      status: res.status,
      ok: res.ok,
      database: res.database,
      latencyMs: res.latencyMs,
    };
    healthHistory.unshift(entry);
    if (healthHistory.length > MAX_HISTORY) healthHistory.length = MAX_HISTORY;

    console.log(
      `[HealthCheck ${timestamp}] target=${targetUrl} status=${res.status} ok=${res.ok} db=${res.database} latency=${res.latencyMs}ms`
    );
    return entry;
  } catch (err) {
    // During Render zero-downtime deploy warm-up, external URL may not route yet; try local loopback
    if (targetUrl !== localUrl) {
      try {
        const localRes = await pingUrl(localUrl);
        const entry: HealthLogEntry = {
          timestamp,
          targetUrl: localUrl,
          status: localRes.status,
          ok: localRes.ok,
          database: localRes.database,
          latencyMs: localRes.latencyMs,
        };
        healthHistory.unshift(entry);
        if (healthHistory.length > MAX_HISTORY) healthHistory.length = MAX_HISTORY;

        console.log(
          `[HealthCheck ${timestamp}] target=${localUrl} (fallback) status=${localRes.status} ok=${localRes.ok} db=${localRes.database} latency=${localRes.latencyMs}ms`
        );
        return entry;
      } catch {
        // fall through to log original error
      }
    }

    const message = err instanceof Error ? err.message : "Health check request failed";
    const entry: HealthLogEntry = {
      timestamp,
      targetUrl,
      status: null,
      ok: false,
      database: "unreachable",
      latencyMs: 0,
      error: message,
    };
    healthHistory.unshift(entry);
    if (healthHistory.length > MAX_HISTORY) healthHistory.length = MAX_HISTORY;

    console.warn(`[HealthCheck ${timestamp}] target=${targetUrl} ok=false error="${message}"`);
    return entry;
  }
}

export function startKeepAliveHealthChecker(): void {
  if (timer) return;
  const intervalMs = env.keepAliveIntervalMs;
  const targetUrl = getKeepAliveTargetUrl();
  console.log(
    `[HealthCheck] Keep-alive scheduler active: pinging ${targetUrl} every ${Math.round(intervalMs / 1000)}s`
  );

  setTimeout(() => {
    void runHealthPing();
  }, 5_000);

  timer = setInterval(() => {
    void runHealthPing();
  }, intervalMs);

  timer.unref?.();
}
