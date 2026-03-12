/**
 * TATVA — useGraph hook.
 * Returns graph neighborhood/path data from the active DataContext provider.
 */

"use client";

import { useCallback, useState } from "react";
import { useDataContext } from "@/providers/DataContext";
import type { NeighborhoodData, PathData } from "@/types/domain";

interface UseGraphResult {
  neighborhood: NeighborhoodData | null;
  path: PathData | null;
  loading: boolean;
  error: string | null;
  fetchNeighborhood: (entityId: string, depth?: number) => void;
  fetchPath: (fromId: string, toId: string) => void;
}

export function useGraph(): UseGraphResult {
  const { provider } = useDataContext();
  const [neighborhood, setNeighborhood] = useState<NeighborhoodData | null>(null);
  const [path, setPath] = useState<PathData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchNeighborhood = useCallback(
    async (entityId: string, depth = 2) => {
      setLoading(true);
      setError(null);
      try {
        const data = (await provider.getNeighborhood(entityId, depth)) as NeighborhoodData;
        setNeighborhood(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to fetch neighborhood");
      } finally {
        setLoading(false);
      }
    },
    [provider]
  );

  const fetchPath = useCallback(
    async (fromId: string, toId: string) => {
      setLoading(true);
      setError(null);
      try {
        const data = (await provider.getPath(fromId, toId)) as PathData;
        setPath(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to fetch path");
      } finally {
        setLoading(false);
      }
    },
    [provider]
  );

  return { neighborhood, path, loading, error, fetchNeighborhood, fetchPath };
}
