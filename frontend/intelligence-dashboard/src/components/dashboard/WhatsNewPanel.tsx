"use client";

import type { WhatsNewItem } from "@/types/domain";
import { cn } from "@/lib/utils";

/**
 * Default mock "What's New" items for when the provider doesn't supply them.
 */
const DEFAULT_ITEMS: WhatsNewItem[] = [
  { type: "entity", text: "New entity: INS Tushil (Defense)", time: "2 min ago", icon: "🆕" },
  { type: "relation", text: "New link: India → TRADES_WITH → UAE", time: "8 min ago", icon: "🔗" },
  { type: "credibility", text: "Credibility updated: CHIPS Act impact (0.72 → 0.85)", time: "15 min ago", icon: "📊" },
  { type: "contradiction", text: "Contradiction: India GDP growth (7.2% vs 6.8%)", time: "22 min ago", icon: "⚠️" },
  { type: "anomaly", text: "Anomaly: Unusual spike in South China Sea mentions", time: "35 min ago", icon: "🔍" },
  { type: "entity", text: "New entity: Quad Summit 2026 (Geopolitics)", time: "1h ago", icon: "🆕" },
];

const typeColors: Record<string, string> = {
  entity: "bg-navy-50 dark:bg-navy-800/30",
  relation: "bg-india-green-50 dark:bg-india-green-800/20",
  credibility: "bg-teal-50 dark:bg-saffron-800/20",
  contradiction: "bg-red-50 dark:bg-red-800/20",
  anomaly: "bg-amber-50 dark:bg-amber-800/20",
};

interface WhatsNewPanelProps {
  items?: WhatsNewItem[];
}

/**
 * WhatsNewPanel — Shows latest changes from the last 24h.
 * Indian tricolor-themed activity feed.
 */
export function WhatsNewPanel({ items = DEFAULT_ITEMS }: WhatsNewPanelProps) {
  return (
    <div>
      <h2 className="text-sm font-bold text-navy-700 dark:text-slate-300 mb-3 uppercase tracking-wider flex items-center gap-2">
        <div className="w-1 h-4 bg-teal-500 rounded-full" />
        What&apos;s New (Last 24h)
      </h2>
      <div className="sl-card overflow-hidden dark:bg-navy-800 dark:border-navy-600">
        <div className="divide-y divide-slate-100 dark:divide-navy-700">
          {items.map((change, i) => (
            <div
              key={i}
              className="flex items-center gap-3 px-5 py-3 hover:bg-slate-50 dark:hover:bg-navy-700/50 transition-colors"
            >
              <div className={cn(
                "w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 text-sm",
                typeColors[change.type] || "bg-slate-100",
              )}>
                {change.icon}
              </div>
              <span className="text-[13px] text-navy-700 dark:text-slate-300 flex-1">
                {change.text}
              </span>
              <span className="text-[11px] text-slate-400 dark:text-slate-500 whitespace-nowrap">
                {change.time}
              </span>
            </div>
          ))}
          {items.length === 0 && (
            <div className="px-4 py-6 text-center text-sm text-slate-400">
              No recent changes in the last 24 hours.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
