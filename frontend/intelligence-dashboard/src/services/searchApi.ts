/**
 * TATVA — Search API service.
 */

import type { TatvaEntity } from "@/types/domain";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...options?.headers },
    ...options,
  });
  if (!res.ok) throw new Error(`API error: ${res.status} ${res.statusText}`);
  return res.json() as Promise<T>;
}

export const searchApi = {
  search: (query: string): Promise<TatvaEntity[]> =>
    apiFetch<TatvaEntity[]>(`/search?q=${encodeURIComponent(query)}`),

  autocomplete: (prefix: string): Promise<TatvaEntity[]> =>
    apiFetch<TatvaEntity[]>(`/search/autocomplete?q=${encodeURIComponent(prefix)}`),
};
