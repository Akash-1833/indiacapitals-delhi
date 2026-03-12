/**
 * TATVA — useDomains hook.
 * Returns domain statistics from the active DataContext provider.
 */

"use client";

import { useCallback, useEffect, useState } from "react";
import { useDataContext } from "@/providers/DataContext";
import type { DomainStats } from "@/types/domain";

interface UseDomainsResult {
  domains: DomainStats[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useDomains(): UseDomainsResult {
  const { provider } = useDataContext();
  const [domains, setDomains] = useState<DomainStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDomains = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = (await provider.getDomainStats()) as DomainStats[];
      setDomains(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch domains");
    } finally {
      setLoading(false);
    }
  }, [provider]);

  useEffect(() => {
    fetchDomains();
  }, [fetchDomains]);

  return { domains, loading, error, refetch: fetchDomains };
}
