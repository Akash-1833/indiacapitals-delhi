"use client";

import type { TatvaEntity } from "@/types/domain";
import { DOMAIN_COLORS, DOMAIN_ICONS } from "@/types/domain";

interface EntitySuggestionProps {
  entity: TatvaEntity;
  onClick: (entity: TatvaEntity) => void;
  isHighlighted?: boolean;
}

const TYPE_BADGE_COLORS: Record<string, string> = {
  PERSON: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
  ORGANIZATION: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300",
  LOCATION: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300",
  EVENT: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",
  TECHNOLOGY: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300",
  RESOURCE: "bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-300",
  DOCUMENT: "bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-300",
  DATETIME: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300",
  METRIC: "bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-300",
};

/**
 * EntitySuggestion — Autocomplete dropdown item showing an entity match.
 *
 * Displays: entity name, type badge, domain icon + color, credibility score.
 */
export function EntitySuggestion({ entity, onClick, isHighlighted }: EntitySuggestionProps) {
  const icon = DOMAIN_ICONS[entity.domain] ?? "📁";
  const badgeClass = TYPE_BADGE_COLORS[entity.type] ?? TYPE_BADGE_COLORS.DOCUMENT;

  return (
    <button
      onClick={() => onClick(entity)}
      className={`w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors ${
        isHighlighted
          ? "bg-teal-50 dark:bg-teal-900/20"
          : "hover:bg-slate-50 dark:hover:bg-slate-700/50"
      }`}
      role="option"
      aria-selected={isHighlighted}
    >
      <span className="text-lg" aria-hidden="true">
        {icon}
      </span>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">
            {entity.canonicalName}
          </span>
          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${badgeClass}`}>
            {entity.type}
          </span>
        </div>
        {entity.description && (
          <p className="text-[11px] text-slate-400 dark:text-slate-500 truncate mt-0.5">
            {entity.description}
          </p>
        )}
      </div>
      <span className="text-[11px] font-mono text-slate-400">
        {entity.credibilityScore.toFixed(2)}
      </span>
    </button>
  );
}
