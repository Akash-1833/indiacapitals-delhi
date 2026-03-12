/**
 * TATVA — useSearch hook.
 * Returns search results from the active DataContext provider.
 */

"use client";

import { useCallback, useState } from "react";
import { useDataContext } from "@/providers/DataContext";
import type { TatvaEntity } from "@/types/domain";

interface UseSearchResult {
  results: TatvaEntity[];
  loading: boolean;
  error: string | null;
  search: (query: string) => void;
}

export function useSearch(): UseSearchResult {
  const { provider } = useDataContext();
  const [results, setResults] = useState<TatvaEntity[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const search = useCallback(
    async (query: string) => {
      if (!query.trim()) {
        setResults([]);
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const data = (await provider.search(query)) as TatvaEntity[];
        setResults(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Search failed");
      } finally {
        setLoading(false);
      }
    },
    [provider]
  );

  return { results, loading, error, search };
}
