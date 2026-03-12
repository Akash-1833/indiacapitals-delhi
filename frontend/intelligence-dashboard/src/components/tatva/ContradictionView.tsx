/**
 * TATVA — ContradictionView + SourceComparison.
 *
 * Side-by-side view of conflicting sources. Shows source tier, credibility,
 * publication date, and contradiction penalty applied.
 */

"use client";

import React, { useState } from "react";
import { AlertTriangle, ExternalLink, Scale, ChevronDown, ChevronUp, Shield } from "lucide-react";
import type { DomainName } from "@/types/domain";
import { DOMAIN_COLORS } from "@/types/domain";

// ── Types ──

export interface ContradictionSource {
  sourceName: string;
  sourceTier: number;
  claim: string;
  publishedAt: string;
  url?: string;
  credibilityScore: number;
}

export interface Contradiction {
  id: string;
  subject: string;
  domain: DomainName;
  fact: string;
  sourceA: ContradictionSource;
  sourceB: ContradictionSource;
  detectedAt: string;
  resolved?: boolean;
  resolution?: string;
}

// ── Tier Badge ──

const TIER_CONFIG: Record<number, { label: string; color: string }> = {
  1: { label: "T1 — Highest", color: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300" },
  2: { label: "T2 — High", color: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300" },
  3: { label: "T3 — Medium", color: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300" },
  4: { label: "T4 — Low", color: "bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300" },
  5: { label: "T5 — Lowest", color: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300" },
};

function TierBadge({ tier }: { tier: number }) {
  const cfg = TIER_CONFIG[tier] || TIER_CONFIG[5];
  return (
    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${cfg.color}`} data-testid={`tier-badge-${tier}`}>
      {cfg.label}
    </span>
  );
}

// ── SourceComparison (single source card within the comparison) ──

interface SourceComparisonProps {
  source: ContradictionSource;
  side: "A" | "B";
}

export function SourceComparison({ source, side }: SourceComparisonProps) {
  const credColor =
    source.credibilityScore >= 0.7 ? "text-emerald-600" : source.credibilityScore >= 0.4 ? "text-amber-600" : "text-red-600";

  return (
    <div
      className={`flex-1 p-4 rounded-xl border-2 ${
        side === "A"
          ? "border-blue-200 dark:border-blue-800 bg-blue-50/30 dark:bg-blue-900/10"
          : "border-orange-200 dark:border-orange-800 bg-orange-50/30 dark:bg-orange-900/10"
      }`}
      data-testid={`source-comparison-${side.toLowerCase()}`}
    >
      {/* Source Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className={`text-xs font-bold px-2 py-0.5 rounded ${side === "A" ? "bg-blue-100 text-blue-700" : "bg-orange-100 text-orange-700"}`}>
            Source {side}
          </span>
          <span className="text-sm font-bold text-slate-800 dark:text-slate-200">{source.sourceName}</span>
        </div>
        <TierBadge tier={source.sourceTier} />
      </div>

      {/* Claim */}
      <blockquote className="text-sm text-slate-700 dark:text-slate-300 border-l-3 border-slate-300 dark:border-slate-600 pl-3 mb-3 italic leading-relaxed" data-testid={`claim-${side.toLowerCase()}`}>
        &ldquo;{source.claim}&rdquo;
      </blockquote>

      {/* Meta */}
      <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
        <span className={`font-bold ${credColor}`}>
          <Shield className="w-3 h-3 inline mr-0.5" />
          {(source.credibilityScore * 100).toFixed(0)}% credibility
        </span>
        <span>
          {new Date(source.publishedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
        </span>
        {source.url && (
          <a
            href={source.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-teal-500 hover:underline flex items-center gap-0.5"
            aria-label={`Open ${source.sourceName} article`}
          >
            <ExternalLink className="w-3 h-3" /> Source
          </a>
        )}
      </div>
    </div>
  );
}

// ── ContradictionView (full contradiction card) ──

interface ContradictionViewProps {
  contradiction: Contradiction;
  onResolve?: (id: string, resolution: string) => void;
}

export function ContradictionView({ contradiction, onResolve }: ContradictionViewProps) {
  const [expanded, setExpanded] = useState(true);
  const [showResolve, setShowResolve] = useState(false);
  const [resolution, setResolution] = useState("");

  const { subject, domain, fact, sourceA, sourceB, detectedAt, resolved } = contradiction;

  const handleResolve = () => {
    if (onResolve && resolution.trim()) {
      onResolve(contradiction.id, resolution);
      setShowResolve(false);
    }
  };

  return (
    <div
      className={`bg-white dark:bg-slate-800 rounded-xl border shadow-sm ${
        resolved
          ? "border-slate-200 dark:border-slate-700 opacity-70"
          : "border-amber-300 dark:border-amber-700"
      }`}
      data-testid={`contradiction-${contradiction.id}`}
      role="article"
      aria-label={`Contradiction about ${subject}`}
    >
      {/* Header */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between px-4 py-3 text-left"
        aria-expanded={expanded}
        data-testid={`contradiction-header-${contradiction.id}`}
      >
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-500" />
          <span className="text-sm font-bold text-slate-800 dark:text-slate-200">{subject}</span>
          <span
            className="text-[10px] px-1.5 py-0.5 rounded font-bold text-white"
            style={{ backgroundColor: DOMAIN_COLORS[domain] || "#94a3b8" }}
          >
            {domain}
          </span>
          {resolved && (
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300 font-bold">
              Resolved
            </span>
          )}
        </div>
        {expanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
      </button>

      {expanded && (
        <div className="px-4 pb-4 space-y-3">
          {/* Fact in question */}
          <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-700/50">
            <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase">Disputed Fact</span>
            <p className="text-sm text-slate-700 dark:text-slate-300 mt-0.5">{fact}</p>
          </div>

          {/* Side-by-side comparison */}
          <div className="flex gap-3" data-testid="comparison-container">
            <SourceComparison source={sourceA} side="A" />
            <div className="flex items-center">
              <Scale className="w-5 h-5 text-amber-500" />
            </div>
            <SourceComparison source={sourceB} side="B" />
          </div>

          {/* Credibility penalty notice */}
          <div className="flex items-center gap-2 p-2.5 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800" data-testid="penalty-notice">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
            <p className="text-xs text-amber-700 dark:text-amber-300">
              <strong>Credibility penalty applied:</strong> −0.2 per contradicting source.
              Both claims carry reduced confidence until corroborated by independent sources.
            </p>
          </div>

          {/* Meta */}
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Detected: {new Date(detectedAt).toLocaleString("en-IN")}</span>
            {!resolved && onResolve && (
              <button
                onClick={() => setShowResolve(!showResolve)}
                className="text-teal-500 hover:underline font-medium"
                data-testid="resolve-btn"
              >
                Mark as resolved
              </button>
            )}
          </div>

          {/* Resolution input */}
          {showResolve && (
            <div className="flex gap-2" data-testid="resolve-form">
              <label htmlFor={`resolve-${contradiction.id}`} className="sr-only">Resolution</label>
              <input
                id={`resolve-${contradiction.id}`}
                type="text"
                placeholder="Resolution notes..."
                value={resolution}
                onChange={(e) => setResolution(e.target.value)}
                className="flex-1 px-3 py-1.5 text-sm rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200"
              />
              <button
                onClick={handleResolve}
                disabled={!resolution.trim()}
                className="px-3 py-1.5 text-xs font-medium bg-teal-500 text-white rounded-lg hover:bg-teal-700 disabled:opacity-50"
                data-testid="submit-resolve"
              >
                Resolve
              </button>
            </div>
          )}

          {/* Existing resolution */}
          {resolved && contradiction.resolution && (
            <div className="p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800" data-testid="resolution-display">
              <span className="text-[10px] font-bold text-emerald-600 uppercase">Resolution</span>
              <p className="text-xs text-emerald-700 dark:text-emerald-300 mt-0.5">{contradiction.resolution}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ── ContradictionList — renders multiple contradictions ──

interface ContradictionListProps {
  contradictions: Contradiction[];
  onResolve?: (id: string, resolution: string) => void;
}

export function ContradictionList({ contradictions, onResolve }: ContradictionListProps) {
  if (contradictions.length === 0) {
    return (
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-8 text-center" data-testid="no-contradictions">
        <AlertTriangle className="w-10 h-10 text-slate-200 dark:text-slate-600 mx-auto mb-3" />
        <p className="text-sm text-slate-500 dark:text-slate-400">No contradictions detected.</p>
        <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Sources are currently consistent.</p>
      </div>
    );
  }

  const unresolved = contradictions.filter((c) => !c.resolved);
  const resolvedList = contradictions.filter((c) => c.resolved);

  return (
    <div className="space-y-4" data-testid="contradiction-list">
      {unresolved.length > 0 && (
        <div className="flex items-center gap-2 text-sm">
          <AlertTriangle className="w-4 h-4 text-amber-500" />
          <span className="font-bold text-slate-700 dark:text-slate-200">{unresolved.length} Active Contradiction{unresolved.length !== 1 ? "s" : ""}</span>
        </div>
      )}
      {unresolved.map((c) => (
        <ContradictionView key={c.id} contradiction={c} onResolve={onResolve} />
      ))}
      {resolvedList.length > 0 && (
        <>
          <p className="text-xs font-bold text-slate-400 uppercase mt-4">Resolved ({resolvedList.length})</p>
          {resolvedList.map((c) => (
            <ContradictionView key={c.id} contradiction={c} />
          ))}
        </>
      )}
    </div>
  );
}

export default ContradictionView;
