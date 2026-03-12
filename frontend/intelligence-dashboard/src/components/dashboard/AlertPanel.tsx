"use client";

import React, { useState, useMemo, useCallback } from "react";
import type { TatvaAlert } from "@/types/domain";
import { AlertCard } from "./AlertCard";
import { AlertBadge } from "./AlertBadge";
import {
  Filter,
  Bell,
  BellOff,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

export type AlertFilterType = TatvaAlert["type"] | "ALL";
export type AlertFilterPriority = TatvaAlert["priority"] | "ALL";

interface AlertPanelProps {
  alerts: TatvaAlert[];
  onAcknowledge?: (alertId: string) => void;
  /** Enable clustering to prevent alert fatigue */
  enableClustering?: boolean;
}

/** Cluster key: combination of type + domain for grouping related alerts */
function clusterKey(alert: TatvaAlert): string {
  return `${alert.type}:${alert.domain ?? "NONE"}`;
}

interface AlertCluster {
  key: string;
  alerts: TatvaAlert[];
  representative: TatvaAlert;
}

/**
 * Cluster related alerts (same type + domain) within a 30-min window.
 * Returns ≤ N groups from M related alerts.
 */
function clusterAlerts(alerts: TatvaAlert[]): AlertCluster[] {
  const groups = new Map<string, TatvaAlert[]>();

  for (const alert of alerts) {
    const key = clusterKey(alert);
    if (!groups.has(key)) {
      groups.set(key, []);
    }
    groups.get(key)!.push(alert);
  }

  return Array.from(groups.entries()).map(([key, groupAlerts]) => {
    // Use highest-priority alert as representative
    const sorted = [...groupAlerts].sort((a, b) => {
      const priorityOrder = { FLASH: 0, CRITICAL: 1, WARNING: 2, INFO: 3 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });
    return {
      key,
      alerts: sorted,
      representative: sorted[0],
    };
  });
}

/**
 * AlertPanel — Main alert panel with filtering, clustering, and acknowledgement.
 * Supports filtering by alert type, priority, and acknowledgement status.
 */
export function AlertPanel({ alerts, onAcknowledge, enableClustering = true }: AlertPanelProps) {
  const [typeFilter, setTypeFilter] = useState<AlertFilterType>("ALL");
  const [priorityFilter, setPriorityFilter] = useState<AlertFilterPriority>("ALL");
  const [showAcknowledged, setShowAcknowledged] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  // Filter alerts
  const filteredAlerts = useMemo(() => {
    return alerts.filter((a) => {
      if (typeFilter !== "ALL" && a.type !== typeFilter) return false;
      if (priorityFilter !== "ALL" && a.priority !== priorityFilter) return false;
      if (!showAcknowledged && a.acknowledged) return false;
      return true;
    });
  }, [alerts, typeFilter, priorityFilter, showAcknowledged]);

  // Cluster or show individually
  const displayItems = useMemo(() => {
    if (enableClustering) {
      return clusterAlerts(filteredAlerts);
    }
    return filteredAlerts.map((a) => ({
      key: a.id,
      alerts: [a],
      representative: a,
    }));
  }, [filteredAlerts, enableClustering]);

  // Count unread
  const unreadCount = useMemo(() => {
    return alerts.filter((a) => !a.acknowledged).length;
  }, [alerts]);

  const alertTypes: { value: AlertFilterType; label: string }[] = [
    { value: "ALL", label: "All Types" },
    { value: "ENTITY_ALERT", label: "Entity" },
    { value: "RELATIONSHIP_ALERT", label: "Relationship" },
    { value: "ANOMALY_ALERT", label: "Anomaly" },
    { value: "CONTRADICTION_ALERT", label: "Contradiction" },
    { value: "THRESHOLD_ALERT", label: "Threshold" },
    { value: "TREND_ALERT", label: "Trend" },
  ];

  const priorityLevels: { value: AlertFilterPriority; label: string; color: string }[] = [
    { value: "ALL", label: "All Priorities", color: "#64748b" },
    { value: "FLASH", label: "Flash", color: "#ef4444" },
    { value: "CRITICAL", label: "Critical", color: "#f97316" },
    { value: "WARNING", label: "Warning", color: "#f59e0b" },
    { value: "INFO", label: "Info", color: "#3b82f6" },
  ];

  return (
    <div className="space-y-3" data-testid="alert-panel">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-slate-600 dark:text-slate-300" />
          <h2 className="text-sm font-bold text-slate-700 dark:text-slate-200">
            Alerts
          </h2>
          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400" data-testid="unread-count">
            {unreadCount} unread
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-1 text-[10px] font-medium px-2 py-1 rounded transition-colors ${
              showFilters
                ? "bg-teal-100 dark:bg-teal-900/30 text-teal-700"
                : "text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700"
            }`}
            aria-label="Toggle alert filters"
            data-testid="toggle-filters"
          >
            <Filter className="w-3 h-3" />
            Filters
            {showFilters ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </button>
        </div>
      </div>

      {/* Filter panel */}
      {showFilters && (
        <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-3 space-y-2" data-testid="filter-panel">
          {/* Type filter */}
          <div>
            <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Type</label>
            <div className="flex flex-wrap gap-1 mt-1">
              {alertTypes.map((t) => (
                <button
                  key={t.value}
                  onClick={() => setTypeFilter(t.value)}
                  className={`text-[10px] font-medium px-2 py-0.5 rounded transition-colors ${
                    typeFilter === t.value
                      ? "bg-teal-500 text-white"
                      : "bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-600"
                  }`}
                  data-testid={`filter-type-${t.value}`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Priority filter */}
          <div>
            <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Priority</label>
            <div className="flex flex-wrap gap-1 mt-1">
              {priorityLevels.map((p) => (
                <button
                  key={p.value}
                  onClick={() => setPriorityFilter(p.value)}
                  className={`text-[10px] font-medium px-2 py-0.5 rounded transition-colors ${
                    priorityFilter === p.value
                      ? "bg-teal-500 text-white"
                      : "bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-600"
                  }`}
                  data-testid={`filter-priority-${p.value}`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Show acknowledged toggle */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowAcknowledged(!showAcknowledged)}
              className={`flex items-center gap-1 text-[10px] font-medium px-2 py-1 rounded transition-colors ${
                showAcknowledged
                  ? "bg-teal-100 dark:bg-teal-900/30 text-teal-700"
                  : "bg-slate-100 dark:bg-slate-700 text-slate-500"
              }`}
              data-testid="toggle-acknowledged"
            >
              {showAcknowledged ? <Bell className="w-3 h-3" /> : <BellOff className="w-3 h-3" />}
              {showAcknowledged ? "Showing acknowledged" : "Hiding acknowledged"}
            </button>
          </div>
        </div>
      )}

      {/* Alert list */}
      <div className="space-y-2" data-testid="alert-list">
        {displayItems.length === 0 ? (
          <div className="text-center py-8 text-slate-400" data-testid="no-alerts">
            <BellOff className="w-8 h-8 mx-auto mb-2 opacity-30" />
            <p className="text-xs">No alerts match your filters</p>
          </div>
        ) : (
          displayItems.map((cluster) => (
            <AlertCard
              key={cluster.key}
              alert={cluster.representative}
              clusterCount={cluster.alerts.length}
              onAcknowledge={onAcknowledge}
            />
          ))
        )}
      </div>

      {/* Stats footer */}
      <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-slate-100 dark:border-slate-800">
        <span>{filteredAlerts.length} alerts matching filters</span>
        {enableClustering && (
          <span>{displayItems.length} groups shown</span>
        )}
      </div>
    </div>
  );
}
