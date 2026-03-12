"use client";

import React from "react";
import { Bell } from "lucide-react";

interface AlertBadgeProps {
  /** Number of unread / unacknowledged alerts */
  count: number;
  /** Optional click handler */
  onClick?: () => void;
}

/** Priority color mapping for badge styling */
const PRIORITY_COLORS = {
  INFO: "bg-blue-500",
  WARNING: "bg-amber-500",
  CRITICAL: "bg-orange-500",
  FLASH: "bg-red-500",
} as const;

/**
 * AlertBadge — Sidebar/navbar badge showing unread alert count.
 * Shows a bell icon with a numbered badge overlay.
 */
export function AlertBadge({ count, onClick }: AlertBadgeProps) {
  return (
    <button
      onClick={onClick}
      className="relative p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
      aria-label={count > 0 ? `${count} unread alerts` : "No unread alerts"}
      data-testid="alert-badge"
    >
      <Bell className="w-5 h-5 text-slate-600 dark:text-slate-300" />
      {count > 0 && (
        <span
          className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] flex items-center justify-center rounded-full bg-red-500 text-white text-[10px] font-bold px-1 animate-pulse"
          data-testid="alert-badge-count"
        >
          {count > 99 ? "99+" : count}
        </span>
      )}
    </button>
  );
}

export { PRIORITY_COLORS };
