"use client";

import { ExternalLink, Shield, AlertTriangle, Code2, Users } from "lucide-react";
import type { AskTatvaResponse, TatvaEntity } from "@/types/domain";
import { DOMAIN_COLORS, DOMAIN_ICONS } from "@/types/domain";

interface QueryResultPanelProps {
  result: AskTatvaResponse;
}

/**
 * ConfidenceGauge — Visual gauge showing confidence level 0–1.
 */
function ConfidenceGauge({ confidence }: { confidence: number }) {
  const pct = Math.round(confidence * 100);
  const color =
    confidence >= 0.8
      ? "text-emerald-500"
      : confidence >= 0.5
        ? "text-amber-500"
        : "text-red-500";
  const bgColor =
    confidence >= 0.8
      ? "bg-emerald-500"
      : confidence >= 0.5
        ? "bg-amber-500"
        : "bg-red-500";

  return (
    <div className="flex items-center gap-2" role="meter" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={`Confidence: ${pct}%`}>
      <Shield className={`w-4 h-4 ${color}`} />
      <div className="flex-1 h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
        <div
          className={`h-full ${bgColor} rounded-full transition-all duration-500`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className={`text-xs font-bold ${color}`}>{pct}%</span>
    </div>
  );
}

/**
 * SourceTierBadge — Shows source reliability tier (T1–T5).
 */
function SourceTierBadge({ tier }: { tier: number }) {
  const colors: Record<number, string> = {
    1: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300",
    2: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
    3: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",
    4: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300",
    5: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300",
  };
  return (
    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${colors[tier] ?? colors[5]}`}>
      T{tier}
    </span>
  );
}

/**
 * QueryResultPanel — Displays the result of an Ask TATVA query.
 *
 * Shows: text answer, confidence gauge, source citations,
 * related entities, generated Cypher query.
 */
export function QueryResultPanel({ result }: QueryResultPanelProps) {
  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">Answer</h3>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Query: &ldquo;{result.query}&rdquo;
          </p>
        </div>
        <div className="w-40">
          <ConfidenceGauge confidence={result.confidence} />
        </div>
      </div>

      {/* Answer Text */}
      <div className="px-6 py-4">
        {result.wasFiltered ? (
          <div className="flex items-start gap-3 p-4 bg-amber-50 dark:bg-amber-900/20 rounded-lg border border-amber-200 dark:border-amber-800">
            <AlertTriangle className="w-5 h-5 text-amber-500 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-amber-700 dark:text-amber-300">Response Filtered</p>
              <p className="text-xs text-amber-600 dark:text-amber-400 mt-1">
                The response was filtered for content safety. Please rephrase your query.
              </p>
            </div>
          </div>
        ) : (
          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
            {result.answer}
          </p>
        )}
      </div>

      {/* Source Citations */}
      {result.sources.length > 0 && (
        <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-700">
          <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">
            Sources ({result.sources.length})
          </h4>
          <div className="space-y-2">
            {result.sources.map((source, i) => (
              <div
                key={i}
                className="flex items-center gap-3 text-sm"
              >
                <SourceTierBadge tier={source.sourceTier} />
                <span className="text-slate-700 dark:text-slate-300 flex-1">
                  {source.sourceName}
                </span>
                {source.publicationDate && (
                  <span className="text-[11px] text-slate-400">{source.publicationDate}</span>
                )}
                {source.url && (
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-teal-500 hover:text-teal-700 dark:text-teal-400"
                    aria-label={`Open ${source.sourceName} source`}
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Related Entities */}
      {result.entities && result.entities.length > 0 && (
        <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-700">
          <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-1">
            <Users className="w-3 h-3" />
            Related Entities ({result.entities.length})
          </h4>
          <div className="flex flex-wrap gap-2">
            {result.entities.map((entity: TatvaEntity) => (
              <span
                key={entity.id}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-slate-700 text-xs text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-600"
              >
                <span>{DOMAIN_ICONS[entity.domain] ?? "📁"}</span>
                {entity.canonicalName}
                <span className="text-[10px] text-slate-400 font-mono">
                  {entity.credibilityScore.toFixed(2)}
                </span>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Generated Cypher */}
      {result.cypherQuery && (
        <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-700">
          <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1">
            <Code2 className="w-3 h-3" />
            Generated Cypher
          </h4>
          <pre className="text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-900 rounded-lg p-3 overflow-x-auto font-mono">
            {result.cypherQuery}
          </pre>
        </div>
      )}
    </div>
  );
}
