/**
 * TATVA — TemporalGraph component.
 *
 * Filters graph edges by valid_from/valid_to dates against a current date,
 * showing how relationships evolve over time.
 */

"use client";

import React, { useMemo } from "react";
import { Clock, TrendingUp, GitBranch } from "lucide-react";
import type { TatvaEntity, TatvaRelationship } from "@/types/domain";
import { DOMAIN_COLORS } from "@/types/domain";

interface TemporalGraphProps {
  entities: TatvaEntity[];
  relationships: TatvaRelationship[];
  currentDate: string; // ISO date
  onEntityClick?: (entity: TatvaEntity) => void;
}

/**
 * Filter relationships that are active at the given date.
 */
function filterByDate(relationships: TatvaRelationship[], date: string): TatvaRelationship[] {
  const d = new Date(date).getTime();
  return relationships.filter((r) => {
    const from = r.validFrom ? new Date(r.validFrom).getTime() : 0;
    const to = r.validTo ? new Date(r.validTo).getTime() : Infinity;
    return d >= from && d <= to;
  });
}

/**
 * Get entities that are involved in active relationships.
 */
function getActiveEntities(
  entities: TatvaEntity[],
  activeRelationships: TatvaRelationship[]
): TatvaEntity[] {
  const activeIds = new Set<string>();
  activeRelationships.forEach((r) => {
    activeIds.add(r.sourceId);
    activeIds.add(r.targetId);
  });
  return entities.filter((e) => activeIds.has(e.id));
}

export function TemporalGraph({ entities, relationships, currentDate, onEntityClick }: TemporalGraphProps) {
  const activeRelationships = useMemo(
    () => filterByDate(relationships, currentDate),
    [relationships, currentDate]
  );

  const activeEntities = useMemo(
    () => getActiveEntities(entities, activeRelationships),
    [entities, activeRelationships]
  );

  // Group relationships by type for summary
  const relTypeCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    activeRelationships.forEach((r) => {
      counts[r.type] = (counts[r.type] || 0) + 1;
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [activeRelationships]);

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm" data-testid="temporal-graph">
      {/* Stats Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-slate-700">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-teal-500" />
          <span className="text-sm font-bold text-slate-700 dark:text-slate-200">
            Graph at {new Date(currentDate).toLocaleDateString("en-IN", { year: "numeric", month: "short", day: "numeric" })}
          </span>
        </div>
        <div className="flex items-center gap-3 text-xs text-slate-500">
          <span className="flex items-center gap-1" data-testid="active-entity-count">
            <TrendingUp className="w-3 h-3" /> {activeEntities.length} entities
          </span>
          <span className="flex items-center gap-1" data-testid="active-rel-count">
            <GitBranch className="w-3 h-3" /> {activeRelationships.length} relationships
          </span>
        </div>
      </div>

      {/* Relationship Type Summary */}
      {relTypeCounts.length > 0 && (
        <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-700 flex flex-wrap gap-1.5" data-testid="rel-type-summary">
          {relTypeCounts.map(([type, count]) => (
            <span
              key={type}
              className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 font-medium"
            >
              {type.replace(/_/g, " ")}: {count}
            </span>
          ))}
        </div>
      )}

      {/* Entity Grid */}
      <div className="p-4">
        {activeEntities.length === 0 ? (
          <div className="text-center py-8" data-testid="no-active-entities">
            <Clock className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
            <p className="text-sm text-slate-400">No active relationships at this date.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2" data-testid="entity-grid">
            {activeEntities.map((entity) => {
              const entityRels = activeRelationships.filter(
                (r) => r.sourceId === entity.id || r.targetId === entity.id
              );
              return (
                <button
                  key={entity.id}
                  onClick={() => onEntityClick?.(entity)}
                  className="p-3 rounded-lg border border-slate-200 dark:border-slate-600 hover:shadow-md transition-all text-left"
                  style={{ borderLeftColor: DOMAIN_COLORS[entity.domain], borderLeftWidth: "3px" }}
                  data-testid={`temporal-entity-${entity.id}`}
                >
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">{entity.canonicalName}</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">{entity.type} · {entityRels.length} rel{entityRels.length !== 1 ? "s" : ""}</p>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Active Relationships List */}
      {activeRelationships.length > 0 && (
        <div className="px-4 pb-4 space-y-1.5" data-testid="active-relationships">
          <h4 className="text-[10px] font-bold text-slate-500 uppercase mb-2">Active Relationships</h4>
          {activeRelationships.slice(0, 10).map((rel, idx) => (
            <div
              key={rel.id || idx}
              className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 dark:bg-slate-700/50 text-xs"
              data-testid={`temporal-rel-${idx}`}
            >
              <span className="font-medium text-slate-700 dark:text-slate-200">{rel.sourceName}</span>
              <span className="px-1.5 py-0.5 rounded bg-teal-100 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300 text-[10px] font-bold">
                {rel.type.replace(/_/g, " ")}
              </span>
              <span className="font-medium text-slate-700 dark:text-slate-200">{rel.targetName}</span>
              {rel.isNegated && <span className="text-[10px] text-red-500 font-bold">NEGATED</span>}
            </div>
          ))}
          {activeRelationships.length > 10 && (
            <p className="text-[10px] text-slate-400 text-center">
              + {activeRelationships.length - 10} more relationships
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export default TemporalGraph;
