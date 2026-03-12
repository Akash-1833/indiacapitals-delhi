"use client";

import type { TatvaEntity } from "@/types/domain";
import { DOMAIN_COLORS, DOMAIN_ICONS } from "@/types/domain";
import { Shield, Link2, Eye, FileText, Bell } from "lucide-react";

interface NodeInfoPanelProps {
  entity: TatvaEntity;
  onClose: () => void;
  onExpandNeighborhood: (entityId: string) => void;
  onFindPath: (entityId: string) => void;
}

/**
 * NodeInfoPanel — Side panel showing entity details on node click.
 */
export function NodeInfoPanel({ entity, onClose, onExpandNeighborhood, onFindPath }: NodeInfoPanelProps) {
  const icon = DOMAIN_ICONS[entity.domain] ?? "📁";
  const domainColor = DOMAIN_COLORS[entity.domain] ?? "#64748b";
  const credPct = Math.round(entity.credibilityScore * 100);

  return (
    <div className="w-72 bg-white dark:bg-slate-800 border-l border-slate-200 dark:border-slate-700 h-full overflow-y-auto">
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Entity Details</span>
        <button
          onClick={onClose}
          className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 text-sm"
          aria-label="Close panel"
        >
          ✕
        </button>
      </div>

      {/* Entity Info */}
      <div className="p-4 space-y-4">
        {/* Name + Type */}
        <div className="flex items-start gap-3">
          <span className="text-2xl">{icon}</span>
          <div>
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">{entity.canonicalName}</h3>
            <div className="flex items-center gap-2 mt-1">
              <span
                className="text-[10px] font-bold px-1.5 py-0.5 rounded text-white"
                style={{ backgroundColor: domainColor }}
              >
                {entity.domain}
              </span>
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400">
                {entity.type}
              </span>
            </div>
          </div>
        </div>

        {/* Description */}
        {entity.description && (
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            {entity.description}
          </p>
        )}

        {/* Credibility */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
              <Shield className="w-3 h-3" />
              Credibility
            </span>
            <span className={`text-xs font-bold ${credPct >= 80 ? "text-emerald-500" : credPct >= 50 ? "text-amber-500" : "text-red-500"}`}>
              {credPct}%
            </span>
          </div>
          <div className="w-full h-2 bg-slate-100 dark:bg-slate-700 rounded-full">
            <div
              className={`h-full rounded-full ${credPct >= 80 ? "bg-emerald-500" : credPct >= 50 ? "bg-amber-500" : "bg-red-500"}`}
              style={{ width: `${credPct}%` }}
            />
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-2">
          {entity.sourceCount !== undefined && (
            <div className="bg-slate-50 dark:bg-slate-700 rounded-lg p-2 text-center">
              <div className="text-sm font-bold text-slate-800 dark:text-slate-200">{entity.sourceCount}</div>
              <div className="text-[10px] text-slate-400">Sources</div>
            </div>
          )}
          {entity.relationshipCount !== undefined && (
            <div className="bg-slate-50 dark:bg-slate-700 rounded-lg p-2 text-center">
              <div className="text-sm font-bold text-slate-800 dark:text-slate-200">{entity.relationshipCount}</div>
              <div className="text-[10px] text-slate-400">Relations</div>
            </div>
          )}
        </div>

        {/* Aliases */}
        {entity.aliases && entity.aliases.length > 0 && (
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Aliases</span>
            <div className="flex flex-wrap gap-1 mt-1">
              {entity.aliases.map((alias) => (
                <span
                  key={alias}
                  className="text-[10px] px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400"
                >
                  {alias}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-700">
          <button
            onClick={() => onExpandNeighborhood(entity.id)}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-teal-50 dark:hover:bg-teal-900/20 hover:text-teal-700 transition-colors"
          >
            <Eye className="w-3.5 h-3.5" />
            Expand Neighborhood
          </button>
          <button
            onClick={() => onFindPath(entity.id)}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-teal-50 dark:hover:bg-teal-900/20 hover:text-teal-700 transition-colors"
          >
            <Link2 className="w-3.5 h-3.5" />
            Find Path To...
          </button>
          <button
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-teal-50 dark:hover:bg-teal-900/20 hover:text-teal-700 transition-colors"
          >
            <FileText className="w-3.5 h-3.5" />
            Generate Report
          </button>
          <button
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-teal-50 dark:hover:bg-teal-900/20 hover:text-teal-700 transition-colors"
          >
            <Bell className="w-3.5 h-3.5" />
            Set Alert
          </button>
        </div>
      </div>
    </div>
  );
}
