/**
 * TATVA — useAlerts hook.
 * Returns alerts from the active DataContext provider.
 */

"use client";

import { useCallback, useEffect, useState } from "react";
import { useDataContext } from "@/providers/DataContext";
import type { TatvaAlert } from "@/types/domain";

interface UseAlertsResult {
  alerts: TatvaAlert[];
  loading: boolean;
  error: string | null;
  unreadCount: number;
  refetch: () => void;
}

export function useAlerts(params?: Record<string, string>): UseAlertsResult {
  const { provider } = useDataContext();
  const [alerts, setAlerts] = useState<TatvaAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAlerts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = (await provider.getAlerts(params)) as TatvaAlert[];
      setAlerts(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch alerts");
    } finally {
      setLoading(false);
    }
  }, [provider, params]);

  useEffect(() => {
    fetchAlerts();
  }, [fetchAlerts]);

  const unreadCount = alerts.filter((a) => !a.acknowledged).length;

  return { alerts, loading, error, unreadCount, refetch: fetchAlerts };
}
