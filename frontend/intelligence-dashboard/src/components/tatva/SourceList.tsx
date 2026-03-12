"use client";

import type { SourceCitation } from "@/types/domain";
import { ExternalLink } from "lucide-react";

interface SourceListProps {
  sources: SourceCitation[];
}

/**
 * Source tier badge with color coding.
 * T1 = Government/Wire (highest), T5 = Anonymous/Social (lowest)
 */
function TierBadge({ tier }: { tier: number }) {
  const colors: Record<number, string> = {
    1: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
    2: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
    3: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
    4: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
    5: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  };

  const labels: Record<number, string> = {
    1: "T1 — Govt/Wire",
    2: "T2 — Major Media",
    3: "T3 — Regional",
    4: "T4 — Blog",
    5: "T5 — Social/Anon",
  };

  return (
    <span
      className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${colors[tier] ?? colors[5]}`}
      title={labels[tier] ?? "Unknown tier"}
      data-testid="tier-badge"
    >
      T{tier}
    </span>
  );
}

/**
 * SourceList — Displays a list of sources for a fact/entity.
 * Each source shows: name, tier badge, publication date, link.
 */
export function SourceList({ sources }: SourceListProps) {
  if (!sources || sources.length === 0) {
    return (
      <div className="text-xs text-slate-400 italic py-2" data-testid="no-sources">
        No sources available
      </div>
    );
  }

  return (
    <div className="space-y-2" data-testid="source-list">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
          Sources ({sources.length})
        </span>
      </div>
      <ul className="space-y-1.5">
        {sources.map((source, idx) => (
          <li
            key={`${source.sourceName}-${idx}`}
            className="flex items-start gap-2 text-xs bg-slate-50 dark:bg-slate-700/50 rounded-lg p-2"
          >
            <TierBadge tier={source.sourceTier} />
            <div className="flex-1 min-w-0">
              <div className="font-medium text-slate-700 dark:text-slate-200 truncate">
                {source.sourceName}
              </div>
              {source.publicationDate && (
                <div className="text-[10px] text-slate-400 mt-0.5">
                  {source.publicationDate}
                </div>
              )}
            </div>
            {source.url && (
              <a
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-teal-500 hover:text-teal-700 shrink-0"
                aria-label={`Open source: ${source.sourceName}`}
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
