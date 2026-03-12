"use client";

import type { TatvaRelationship } from "@/types/domain";
import { DOMAIN_COLORS, type DomainName } from "@/types/domain";
import { ArrowRight } from "lucide-react";

interface RelationshipListProps {
  relationships: TatvaRelationship[];
  maxItems?: number;
}

/**
 * Generate a plain-language description for a relationship.
 * Per copilot-instructions F4.7.8: "Not just A -[TRADES_WITH]-> B"
 * but a human-readable explanation.
 */
function plainLanguage(rel: TatvaRelationship): string {
  if (rel.description) return rel.description;

  const type = rel.type.replace(/_/g, " ").toLowerCase();
  const negation = rel.isNegated ? "does NOT " : "";
  const timeClause = rel.validFrom ? ` (since ${rel.validFrom})` : "";

  return `${rel.sourceName} ${negation}${type} ${rel.targetName}${timeClause}`;
}

/**
 * RelationshipList — Top relationships for an entity with plain-language descriptions.
 */
export function RelationshipList({ relationships, maxItems = 10 }: RelationshipListProps) {
  const displayed = relationships.slice(0, maxItems);

  if (displayed.length === 0) {
    return (
      <div className="text-xs text-slate-400 italic py-2" data-testid="no-relationships">
        No relationships found
      </div>
    );
  }

  return (
    <div className="space-y-2" data-testid="relationship-list">
      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
        Key Relationships ({relationships.length})
      </span>
      <ul className="space-y-1.5">
        {displayed.map((rel) => (
          <li
            key={rel.id}
            className="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-2"
          >
            {/* Relationship header */}
            <div className="flex items-center gap-1.5 text-xs">
              <span className="font-medium text-slate-700 dark:text-slate-200 truncate max-w-[100px]">
                {rel.sourceName}
              </span>
              <ArrowRight className="w-3 h-3 text-slate-400 shrink-0" />
              <span
                className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-teal-100 dark:bg-teal-900/30 text-teal-700 dark:text-teal-400 shrink-0"
                data-testid="relationship-type"
              >
                {rel.type.replace(/_/g, " ")}
              </span>
              <ArrowRight className="w-3 h-3 text-slate-400 shrink-0" />
              <span className="font-medium text-slate-700 dark:text-slate-200 truncate max-w-[100px]">
                {rel.targetName}
              </span>
            </div>

            {/* Plain language description */}
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed" data-testid="plain-language">
              {plainLanguage(rel)}
            </p>

            {/* Metadata row */}
            <div className="flex items-center gap-2 mt-1">
              {rel.credibilityScore !== undefined && (
                <span className={`text-[9px] font-bold ${rel.credibilityScore >= 0.5 ? "text-emerald-500" : "text-amber-500"}`}>
                  {Math.round(rel.credibilityScore * 100)}% credible
                </span>
              )}
              {rel.isNegated && (
                <span className="text-[9px] font-bold px-1 py-0.5 rounded bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400" data-testid="negation-badge">
                  NEGATED
                </span>
              )}
              {rel.validFrom && (
                <span className="text-[9px] text-slate-400">
                  from {rel.validFrom}
                </span>
              )}
              {rel.validTo && (
                <span className="text-[9px] text-slate-400">
                  to {rel.validTo}
                </span>
              )}
            </div>
          </li>
        ))}
      </ul>
      {relationships.length > maxItems && (
        <div className="text-[10px] text-teal-500 text-center pt-1">
          + {relationships.length - maxItems} more relationships
        </div>
      )}
    </div>
  );
}
