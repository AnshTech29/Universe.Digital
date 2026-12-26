const PROD_BACKEND_URL = "https://universe-digital.onrender.com";

function resolveApiBase(): string {
  const configured = (import.meta.env.VITE_API_URL || "").trim().replace(/\/$/, "");
  if (configured) return configured;

  if (typeof window !== "undefined") {
    const host = window.location.hostname;
    if (host === "localhost" || host === "127.0.0.1") {
      return "";
    }
    return PROD_BACKEND_URL;
  }

  return import.meta.env.PROD ? PROD_BACKEND_URL : "";
}

const API_BASE = resolveApiBase();

export function apiUrl(path: string): string {
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return `${API_BASE}${path}`;
}

export function assetUrl(url?: string | null): string {
  if (!url) return "/images/vivobook-light.jpg";
  if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("data:")) return url;
  if (url.startsWith("/uploads/")) return `${API_BASE}${url}`;
  return url;
}

export function apiFetch(input: string, init: RequestInit = {}): Promise<Response> {
  return fetch(apiUrl(input), {
    ...init,
    credentials: "include",
  });
}
