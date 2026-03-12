/**
 * TATVA — PathVisualization component.
 *
 * Renders a found path between two entities as a horizontal chain
 * with nodes and labeled edges, plus hop explanations.
 */

"use client";

import React from "react";
import { ArrowRight, Download, FileText, AlertCircle } from "lucide-react";
import type { PathData, TatvaEntity, TatvaRelationship } from "@/types/domain";
import { DOMAIN_COLORS } from "@/types/domain";

interface PathVisualizationProps {
  pathData: PathData;
  onExportEvidence?: () => void;
}

/**
 * Generate a plain-language explanation of a relationship edge.
 */
function explainHop(edge: TatvaRelationship): string {
  const verb = edge.type
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());

  const negation = edge.isNegated ? " (NEGATED)" : "";
  const period = edge.validFrom
    ? ` since ${new Date(edge.validFrom).toLocaleDateString("en-IN", { year: "numeric", month: "short" })}`
    : "";

  return edge.description || `${edge.sourceName} ${verb} ${edge.targetName}${negation}${period}`;
}

export function PathVisualization({ pathData, onExportEvidence }: PathVisualizationProps) {
  const { from, to, path: intermediaries, edges, hops } = pathData;

  // Build the full node chain: [from, ...intermediaries, to]
  const nodeChain: TatvaEntity[] = [from, ...intermediaries, to];

  if (hops === 0 && intermediaries.length === 0 && edges.length === 0) {
    return (
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-8 text-center" data-testid="no-path-found">
        <AlertCircle className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
        <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">No connection found</p>
        <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">These entities may not be connected in the current graph.</p>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm" data-testid="path-visualization">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-slate-700">
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-slate-700 dark:text-slate-200">
            Path: {from.canonicalName} → {to.canonicalName}
          </span>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-teal-50 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300 font-bold">
            {hops} hop{hops !== 1 ? "s" : ""}
          </span>
        </div>
        {onExportEvidence && (
          <button
            onClick={onExportEvidence}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700"
            data-testid="export-evidence-btn"
          >
            <Download className="w-3 h-3" />
            Export Evidence
          </button>
        )}
      </div>

      {/* Visual Path Chain */}
      <div className="p-4 overflow-x-auto">
        <div className="flex items-center gap-1 min-w-max" data-testid="path-chain">
          {nodeChain.map((node, idx) => (
            <React.Fragment key={node.id}>
              {/* Node */}
              <div
                className="flex flex-col items-center p-3 rounded-xl border-2 min-w-[120px]"
                style={{ borderColor: DOMAIN_COLORS[node.domain] || "#94a3b8" }}
                data-testid={`path-node-${idx}`}
              >
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200 text-center">
                  {node.canonicalName}
                </span>
                <span
                  className="text-[9px] mt-1 px-1.5 py-0.5 rounded-full font-bold text-white"
                  style={{ backgroundColor: DOMAIN_COLORS[node.domain] || "#94a3b8" }}
                >
                  {node.type}
                </span>
                <span className="text-[9px] text-slate-400 mt-0.5">
                  ⊕ {(node.credibilityScore * 100).toFixed(0)}%
                </span>
              </div>

              {/* Edge arrow + label */}
              {idx < nodeChain.length - 1 && (
                <div className="flex flex-col items-center mx-1" data-testid={`path-edge-${idx}`}>
                  <span className="text-[9px] text-slate-500 dark:text-slate-400 font-medium mb-0.5 max-w-[100px] text-center leading-tight">
                    {edges[idx]?.type?.replace(/_/g, " ") || "RELATED"}
                  </span>
                  <ArrowRight className="w-5 h-5 text-teal-500" />
                  {edges[idx]?.credibilityScore != null && (
                    <span className="text-[8px] text-slate-400 mt-0.5">
                      {(edges[idx].credibilityScore! * 100).toFixed(0)}%
                    </span>
                  )}
                </div>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Hop Explanations */}
      {edges.length > 0 && (
        <div className="px-4 pb-4 space-y-2" data-testid="hop-explanations">
          <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase flex items-center gap-1.5">
            <FileText className="w-3 h-3" /> Plain-Language Explanation
          </h4>
          {edges.map((edge, idx) => (
            <div
              key={edge.id || idx}
              className="flex items-start gap-2 p-2 rounded-lg bg-slate-50 dark:bg-slate-700/50"
              data-testid={`hop-explanation-${idx}`}
            >
              <span className="text-[10px] font-bold text-teal-500 bg-teal-50 dark:bg-teal-900/30 rounded-full w-5 h-5 flex items-center justify-center shrink-0 mt-0.5">
                {idx + 1}
              </span>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {explainHop(edge)}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default PathVisualization;
