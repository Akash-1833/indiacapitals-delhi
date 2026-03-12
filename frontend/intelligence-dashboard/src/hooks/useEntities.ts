/**
 * TATVA — useEntities hook.
 * Returns entity data from the active DataContext provider.
 */

"use client";

import { useCallback, useEffect, useState } from "react";
import { useDataContext } from "@/providers/DataContext";
import type { TatvaEntity } from "@/types/domain";

interface UseEntitiesResult {
  entities: TatvaEntity[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useEntities(params?: Record<string, string>): UseEntitiesResult {
  const { provider } = useDataContext();
  const [entities, setEntities] = useState<TatvaEntity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchEntities = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = (await provider.getEntities(params)) as TatvaEntity[];
      setEntities(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch entities");
    } finally {
      setLoading(false);
    }
  }, [provider, params]);

  useEffect(() => {
    fetchEntities();
  }, [fetchEntities]);

  return { entities, loading, error, refetch: fetchEntities };
}
