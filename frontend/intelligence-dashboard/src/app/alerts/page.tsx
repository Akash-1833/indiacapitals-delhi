"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useDataContext } from "@/providers/DataContext";
import { AlertPanel } from "@/components/dashboard/AlertPanel";
import { AlertBadge } from "@/components/dashboard/AlertBadge";
import type { TatvaAlert } from "@/types/domain";

export default function AlertsPage() {
  const { provider } = useDataContext();
  const [alerts, setAlerts] = useState<TatvaAlert[]>([]);
  const [loaded, setLoaded] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);

  // Load initial alerts
  useEffect(() => {
    const load = async () => {
      try {
        const data = (await provider.getAlerts()) as TatvaAlert[];
        setAlerts(data);
      } catch {
        // silently fail
      }
      setLoaded(true);
    };
    load();
  }, [provider]);

  // WebSocket for real-time alerts (when in live mode)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const wsUrl = process.env.NEXT_PUBLIC_ALERT_WS_URL;
    if (!wsUrl) return;

    try {
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onmessage = (event) => {
        try {
          const newAlert = JSON.parse(event.data) as TatvaAlert;
          setAlerts((prev) => [newAlert, ...prev]);
        } catch {
          // ignore malformed messages
        }
      };

      ws.onerror = () => {
        // WebSocket connection failed — non-fatal
      };

      return () => {
        ws.close();
        wsRef.current = null;
      };
    } catch {
      // WebSocket not available
    }
  }, []);

  const handleAcknowledge = useCallback((alertId: string) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === alertId ? { ...a, acknowledged: true } : a))
    );
  }, []);

  const unreadCount = alerts.filter((a) => !a.acknowledged).length;

  return (
    <div className="p-4 space-y-4 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-slate-800 dark:text-slate-100">
            🔔 Alert Center
          </h1>
          <p className="text-xs text-slate-400">
            Real-time intelligence alerts, anomalies, and notifications
          </p>
        </div>
        <AlertBadge count={unreadCount} />
      </div>

      {/* Alert panel */}
      {loaded ? (
        <AlertPanel
          alerts={alerts}
          onAcknowledge={handleAcknowledge}
          enableClustering={true}
        />
      ) : (
        <div className="flex items-center justify-center py-16">
          <div className="w-8 h-8 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" />
        </div>
      )}
    </div>
  );
}
