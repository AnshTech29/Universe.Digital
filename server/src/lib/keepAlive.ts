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

export async function runHealthPing(): Promise<HealthLogEntry> {
  const targetUrl = getKeepAliveTargetUrl();
  const startedAt = Date.now();
  const timestamp = new Date().toISOString();

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15_000);
    const res = await fetch(targetUrl, {
      method: "GET",
      headers: { "x-keep-alive": "universe-digital-health-checker" },
      signal: controller.signal,
    });
    clearTimeout(timeout);

    const latencyMs = Date.now() - startedAt;
    let dbState = "unknown";
    let ok = res.ok;

    try {
      const data = (await res.json()) as { ok?: boolean; database?: string };
      if (typeof data.ok === "boolean") ok = data.ok;
      if (data.database) dbState = data.database;
    } catch {
      // non-JSON response fallback
    }

    const entry: HealthLogEntry = {
      timestamp,
      targetUrl,
      status: res.status,
      ok,
      database: dbState,
      latencyMs,
    };

    healthHistory.unshift(entry);
    if (healthHistory.length > MAX_HISTORY) healthHistory.length = MAX_HISTORY;

    console.log(
      `[HealthCheck ${timestamp}] target=${targetUrl} status=${res.status} ok=${ok} db=${dbState} latency=${latencyMs}ms`
    );
    return entry;
  } catch (err) {
    const latencyMs = Date.now() - startedAt;
    const message = err instanceof Error ? err.message : "Health check request failed";
    const entry: HealthLogEntry = {
      timestamp,
      targetUrl,
      status: null,
      ok: false,
      database: "unreachable",
      latencyMs,
      error: message,
    };

    healthHistory.unshift(entry);
    if (healthHistory.length > MAX_HISTORY) healthHistory.length = MAX_HISTORY;

    console.warn(
      `[HealthCheck ${timestamp}] target=${targetUrl} ok=false latency=${latencyMs}ms error="${message}"`
    );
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

  // Initial warm-up check 5s after boot, then every 60s continuously
  setTimeout(() => {
    void runHealthPing();
  }, 5_000);

  timer = setInterval(() => {
    void runHealthPing();
  }, intervalMs);

  // Allow process shutdown cleanly when externally stopped
  timer.unref?.();
}
