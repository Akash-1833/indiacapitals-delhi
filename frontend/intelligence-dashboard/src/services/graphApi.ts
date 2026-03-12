/**
 * TATVA — Graph API service.
 * Communicates with the backend graph-service via API gateway.
 */

import type { TatvaEntity, NeighborhoodData, PathData } from "@/types/domain";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...options?.headers },
    ...options,
  });
  if (!res.ok) throw new Error(`API error: ${res.status} ${res.statusText}`);
  return res.json() as Promise<T>;
}

export const graphApi = {
  getEntities: (params?: Record<string, string>): Promise<TatvaEntity[]> => {
    const query = params ? "?" + new URLSearchParams(params).toString() : "";
    return apiFetch<TatvaEntity[]>(`/graph/entities${query}`);
  },

  getEntityById: (id: string): Promise<TatvaEntity> =>
    apiFetch<TatvaEntity>(`/graph/entities/${id}`),

  getNeighborhood: (entityId: string, depth = 2): Promise<NeighborhoodData> =>
    apiFetch<NeighborhoodData>(`/graph/entities/${entityId}/neighborhood?depth=${depth}`),

  getPath: (fromId: string, toId: string): Promise<PathData> =>
    apiFetch<PathData>(`/graph/path?from=${fromId}&to=${toId}`),
};
