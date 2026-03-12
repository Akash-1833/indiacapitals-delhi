"use client";

import React from "react";
import type { TatvaAlert, DomainName } from "@/types/domain";
import { DOMAIN_COLORS, DOMAIN_ICONS } from "@/types/domain";
import {
  AlertTriangle,
  Info,
  Zap,
  Bell,
  Check,
  Clock,
  GitBranch,
  TrendingUp,
  AlertCircle,
  Link2,
} from "lucide-react";

/** Priority → color class mapping */
const PRIORITY_STYLES: Record<TatvaAlert["priority"], { bg: string; border: string; text: string; icon: string }> = {
  INFO: { bg: "bg-blue-50 dark:bg-blue-950/30", border: "border-blue-200 dark:border-blue-800", text: "text-blue-700 dark:text-blue-300", icon: "text-blue-500" },
  WARNING: { bg: "bg-amber-50 dark:bg-amber-950/30", border: "border-amber-200 dark:border-amber-800", text: "text-amber-700 dark:text-amber-300", icon: "text-amber-500" },
  CRITICAL: { bg: "bg-orange-50 dark:bg-orange-950/30", border: "border-orange-200 dark:border-orange-800", text: "text-orange-700 dark:text-orange-300", icon: "text-orange-500" },
  FLASH: { bg: "bg-red-50 dark:bg-red-950/30", border: "border-red-200 dark:border-red-800", text: "text-red-700 dark:text-red-300", icon: "text-red-500" },
};

/** Priority → icon mapping */
function PriorityIcon({ priority }: { priority: TatvaAlert["priority"] }) {
  const style = PRIORITY_STYLES[priority];
  switch (priority) {
    case "FLASH":
      return <Zap className={`w-4 h-4 ${style.icon}`} />;
    case "CRITICAL":
      return <AlertCircle className={`w-4 h-4 ${style.icon}`} />;
    case "WARNING":
      return <AlertTriangle className={`w-4 h-4 ${style.icon}`} />;
    case "INFO":
    default:
      return <Info className={`w-4 h-4 ${style.icon}`} />;
  }
}

/** Alert type → icon mapping */
function TypeIcon({ type }: { type: TatvaAlert["type"] }) {
  switch (type) {
    case "ENTITY_ALERT":
      return <Bell className="w-3 h-3" />;
    case "RELATIONSHIP_ALERT":
      return <Link2 className="w-3 h-3" />;
    case "ANOMALY_ALERT":
      return <AlertTriangle className="w-3 h-3" />;
    case "CONTRADICTION_ALERT":
      return <GitBranch className="w-3 h-3" />;
    case "THRESHOLD_ALERT":
      return <TrendingUp className="w-3 h-3" />;
    case "TREND_ALERT":
      return <TrendingUp className="w-3 h-3" />;
    default:
      return <Bell className="w-3 h-3" />;
  }
}

interface AlertCardProps {
  alert: TatvaAlert;
  onAcknowledge?: (alertId: string) => void;
  /** If this card represents a cluster, show the count */
  clusterCount?: number;
}

/**
 * AlertCard — Individual alert card with priority coloring, type icon,
 * domain badge, timestamp, and acknowledge button.
 */
export function AlertCard({ alert, onAcknowledge, clusterCount }: AlertCardProps) {
  const style = PRIORITY_STYLES[alert.priority];
  const timeAgo = getRelativeTime(alert.createdAt);

  return (
    <div
      className={`relative rounded-lg border p-3 transition-all ${style.bg} ${style.border} ${
        alert.acknowledged ? "opacity-60" : ""
      }`}
      role="article"
      aria-label={`${alert.priority} alert: ${alert.message}`}
      data-testid={`alert-card-${alert.id}`}
      data-priority={alert.priority}
    >
      {/* Priority indicator strip */}
      <div
        className={`absolute left-0 top-0 bottom-0 w-1 rounded-l-lg`}
        style={{
          backgroundColor:
            alert.priority === "FLASH"
              ? "#ef4444"
              : alert.priority === "CRITICAL"
                ? "#f97316"
                : alert.priority === "WARNING"
                  ? "#f59e0b"
                  : "#3b82f6",
        }}
        data-testid={`priority-strip-${alert.id}`}
      />

      <div className="pl-2">
        {/* Header row */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <PriorityIcon priority={alert.priority} />
            <span className={`text-[10px] font-bold uppercase tracking-wider ${style.text}`}>
              {alert.priority}
            </span>
            {clusterCount && clusterCount > 1 && (
              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                +{clusterCount - 1} similar
              </span>
            )}
          </div>
          <div className="flex items-center gap-1 text-[10px] text-slate-400">
            <Clock className="w-3 h-3" />
            {timeAgo}
          </div>
        </div>

        {/* Message */}
        <p className={`text-xs mt-1.5 leading-relaxed ${style.text}`}>{alert.message}</p>

        {/* Footer: type + domain + acknowledge */}
        <div className="flex items-center justify-between mt-2">
          <div className="flex items-center gap-2">
            {/* Alert type badge */}
            <span className="flex items-center gap-1 text-[9px] font-medium px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400">
              <TypeIcon type={alert.type} />
              {alert.type.replace("_ALERT", "").replace(/_/g, " ")}
            </span>

            {/* Domain badge */}
            {alert.domain && (
              <span
                className="text-[9px] font-bold px-1.5 py-0.5 rounded-full text-white"
                style={{ backgroundColor: DOMAIN_COLORS[alert.domain] ?? "#64748b" }}
              >
                {DOMAIN_ICONS[alert.domain]} {alert.domain}
              </span>
            )}
          </div>

          {/* Acknowledge button */}
          {!alert.acknowledged && onAcknowledge && (
            <button
              onClick={() => onAcknowledge(alert.id)}
              className="flex items-center gap-1 text-[10px] font-medium text-slate-500 dark:text-slate-400 hover:text-teal-500 dark:hover:text-teal-400 transition-colors"
              aria-label={`Acknowledge alert: ${alert.message}`}
              data-testid={`ack-btn-${alert.id}`}
            >
              <Check className="w-3 h-3" />
              Acknowledge
            </button>
          )}
          {alert.acknowledged && (
            <span className="flex items-center gap-1 text-[10px] text-emerald-500" data-testid={`acked-${alert.id}`}>
              <Check className="w-3 h-3" />
              Acknowledged
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

/** Format relative time */
function getRelativeTime(dateStr: string): string {
  try {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMin = Math.floor(diffMs / 60000);
    if (diffMin < 1) return "Just now";
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr}h ago`;
    const diffDay = Math.floor(diffHr / 24);
    return `${diffDay}d ago`;
  } catch {
    return dateStr;
  }
}

export { PRIORITY_STYLES };
