/**
 * TATVA — Alert API service.
 */

import type { TatvaAlert } from "@/types/domain";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...options?.headers },
    ...options,
  });
  if (!res.ok) throw new Error(`API error: ${res.status} ${res.statusText}`);
  return res.json() as Promise<T>;
}

export const alertApi = {
  getAlerts: (params?: Record<string, string>): Promise<TatvaAlert[]> => {
    const query = params ? "?" + new URLSearchParams(params).toString() : "";
    return apiFetch<TatvaAlert[]>(`/alerts${query}`);
  },

  acknowledgeAlert: (alertId: string): Promise<void> =>
    apiFetch<void>(`/alerts/${alertId}/acknowledge`, { method: "PUT" }),
};
