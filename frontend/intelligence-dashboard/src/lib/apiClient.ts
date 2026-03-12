/**
 * TATVA — Centralized API client with JWT auth, retry, and error handling.
 *
 * All backend requests flow through this client. Handles:
 * - JWT token storage & auto-refresh
 * - Request/response interceptors
 * - Graceful error messages (never raw stack traces)
 * - Retry with backoff for transient errors
 */

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

// ── Token Management ──

let accessToken: string | null = null;
let refreshToken: string | null = null;

export function setTokens(access: string, refresh: string): void {
  accessToken = access;
  refreshToken = refresh;
  if (typeof window !== "undefined") {
    sessionStorage.setItem("tatva_access_token", access);
    sessionStorage.setItem("tatva_refresh_token", refresh);
  }
}

export function getAccessToken(): string | null {
  if (accessToken) return accessToken;
  if (typeof window !== "undefined") {
    accessToken = sessionStorage.getItem("tatva_access_token");
  }
  return accessToken;
}

export function clearTokens(): void {
  accessToken = null;
  refreshToken = null;
  if (typeof window !== "undefined") {
    sessionStorage.removeItem("tatva_access_token");
    sessionStorage.removeItem("tatva_refresh_token");
  }
}

function getRefreshToken(): string | null {
  if (refreshToken) return refreshToken;
  if (typeof window !== "undefined") {
    refreshToken = sessionStorage.getItem("tatva_refresh_token");
  }
  return refreshToken;
}

// ── Error Types ──

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public code?: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export class ServiceUnavailableError extends ApiError {
  constructor(service: string) {
    super(`Service unavailable: ${service}. Please try again later.`, 503, "SERVICE_UNAVAILABLE");
    this.name = "ServiceUnavailableError";
  }
}

// ── Retry Logic ──

async function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// ── Token Refresh ──

async function refreshAccessToken(): Promise<boolean> {
  const rt = getRefreshToken();
  if (!rt) return false;

  try {
    const res = await fetch(`${API_BASE}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken: rt }),
    });
    if (!res.ok) return false;
    const data = await res.json();
    setTokens(data.accessToken, data.refreshToken || rt);
    return true;
  } catch {
    return false;
  }
}

// ── Core Fetch ──

interface FetchOptions extends RequestInit {
  skipAuth?: boolean;
  retries?: number;
  timeout?: number;
}

export async function apiFetch<T>(path: string, options: FetchOptions = {}): Promise<T> {
  const { skipAuth = false, retries = 2, timeout = 30000, ...fetchOptions } = options;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(fetchOptions.headers as Record<string, string>),
  };

  if (!skipAuth) {
    const token = getAccessToken();
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
  }

  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeout);

      const res = await fetch(`${API_BASE}${path}`, {
        ...fetchOptions,
        headers,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      // Handle 401 — try token refresh once
      if (res.status === 401 && !skipAuth && attempt === 0) {
        const refreshed = await refreshAccessToken();
        if (refreshed) {
          const newToken = getAccessToken();
          if (newToken) headers["Authorization"] = `Bearer ${newToken}`;
          continue; // retry with new token
        }
        clearTokens();
        throw new ApiError("Session expired. Please log in again.", 401, "UNAUTHORIZED");
      }

      if (res.status === 403) {
        throw new ApiError("Access denied. Insufficient clearance level.", 403, "FORBIDDEN");
      }

      if (res.status === 503) {
        throw new ServiceUnavailableError(path.split("/")[1] || "backend");
      }

      if (!res.ok) {
        const body = await res.text();
        let message = `Request failed: ${res.status}`;
        try {
          const json = JSON.parse(body);
          message = json.detail || json.message || message;
        } catch {
          // use default message
        }
        throw new ApiError(message, res.status);
      }

      // Handle 204 No Content
      if (res.status === 204) return undefined as T;

      return (await res.json()) as T;
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));

      // Don't retry client errors (4xx) or abort errors
      if (err instanceof ApiError && err.status < 500) throw err;
      if (err instanceof DOMException && err.name === "AbortError") {
        throw new ApiError("Request timed out. Please try again.", 408, "TIMEOUT");
      }

      // Retry on network / 5xx errors
      if (attempt < retries) {
        await sleep(Math.pow(2, attempt) * 1000); // 1s, 2s backoff
        continue;
      }
    }
  }

  throw lastError || new ApiError("Unknown error", 500);
}

// ── Auth Endpoints ──

export interface LoginRequest {
  username: string;
  password: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    username: string;
    role: string;
    clearanceLevel: number;
  };
}

export async function login(credentials: LoginRequest): Promise<AuthResponse> {
  const data = await apiFetch<AuthResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify(credentials),
    skipAuth: true,
  });
  setTokens(data.accessToken, data.refreshToken);
  return data;
}

export async function logout(): Promise<void> {
  try {
    await apiFetch<void>("/auth/logout", { method: "POST" });
  } finally {
    clearTokens();
  }
}
