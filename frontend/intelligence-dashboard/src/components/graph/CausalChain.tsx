/**
 * TATVA — CausalChain + CascadeTree components.
 *
 * "What is the impact of X?" → traces cascading effects through the graph.
 * Shows downstream entities affected with confidence scores and explanations.
 */

"use client";

import React, { useState } from "react";
import { GitBranch, ChevronRight, ChevronDown, AlertCircle, Zap, TrendingUp } from "lucide-react";
import { DOMAIN_COLORS } from "@/types/domain";
import type { DomainName } from "@/types/domain";

// ── Types ──

export interface CascadeEffect {
  id: string;
  entityName: string;
  entityType: string;
  domain: DomainName;
  impactType: "DIRECT" | "INDIRECT" | "POTENTIAL";
  confidence: number;
  explanation: string;
  level: number; // depth in the cascade tree (1 = immediate, 2 = secondary, etc.)
  children?: CascadeEffect[];
}

export interface CausalChainData {
  trigger: string;
  triggerDomain: DomainName;
  totalEffects: number;
  maxDepth: number;
  effects: CascadeEffect[];
  generatedAt: string;
}

// ── Impact type styling ──

const IMPACT_STYLES: Record<string, { color: string; icon: React.ReactNode }> = {
  DIRECT: { color: "text-red-600 bg-red-50 dark:bg-red-900/20", icon: <Zap className="w-3 h-3" /> },
  INDIRECT: { color: "text-amber-600 bg-amber-50 dark:bg-amber-900/20", icon: <TrendingUp className="w-3 h-3" /> },
  POTENTIAL: { color: "text-blue-600 bg-blue-50 dark:bg-blue-900/20", icon: <AlertCircle className="w-3 h-3" /> },
};

// ── CascadeNode (recursive tree node) ──

interface CascadeNodeProps {
  effect: CascadeEffect;
  onSelect?: (effect: CascadeEffect) => void;
}

function CascadeNode({ effect, onSelect }: CascadeNodeProps) {
  const [expanded, setExpanded] = useState(effect.level <= 2); // auto-expand first 2 levels
  const hasChildren = effect.children && effect.children.length > 0;
  const impact = IMPACT_STYLES[effect.impactType] || IMPACT_STYLES.POTENTIAL;

  const confidenceColor =
    effect.confidence >= 0.7 ? "text-emerald-600" : effect.confidence >= 0.4 ? "text-amber-600" : "text-red-500";

  return (
    <div className="ml-4" data-testid={`cascade-node-${effect.id}`}>
      <div className="flex items-start gap-2 py-1.5">
        {/* Expand/collapse toggle */}
        {hasChildren ? (
          <button
            onClick={() => setExpanded(!expanded)}
            className="p-0.5 rounded hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 mt-0.5 shrink-0"
            aria-expanded={expanded}
            aria-label={`${expanded ? "Collapse" : "Expand"} ${effect.entityName}`}
            data-testid={`toggle-${effect.id}`}
          >
            {expanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
          </button>
        ) : (
          <span className="w-4.5 h-4.5 shrink-0" />
        )}

        {/* Level connector */}
        <div
          className="w-1 self-stretch rounded-full shrink-0"
          style={{ backgroundColor: DOMAIN_COLORS[effect.domain] || "#94a3b8" }}
        />

        {/* Effect content */}
        <button
          onClick={() => onSelect?.(effect)}
          className="flex-1 text-left p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
          data-testid={`effect-${effect.id}`}
        >
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{effect.entityName}</span>
            <span
              className="text-[9px] px-1.5 py-0.5 rounded font-bold text-white"
              style={{ backgroundColor: DOMAIN_COLORS[effect.domain] || "#94a3b8" }}
            >
              {effect.domain}
            </span>
            <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold flex items-center gap-0.5 ${impact.color}`}>
              {impact.icon} {effect.impactType}
            </span>
            <span className={`text-[10px] font-bold ${confidenceColor}`}>
              {(effect.confidence * 100).toFixed(0)}%
            </span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
            {effect.explanation}
          </p>
        </button>
      </div>

      {/* Children */}
      {expanded && hasChildren && (
        <div className="border-l border-slate-200 dark:border-slate-600 ml-2" data-testid={`children-${effect.id}`}>
          {effect.children!.map((child) => (
            <CascadeNode key={child.id} effect={child} onSelect={onSelect} />
          ))}
        </div>
      )}
    </div>
  );
}

// ── CascadeTree (full tree visualization) ──

interface CascadeTreeProps {
  data: CausalChainData;
  onSelectEffect?: (effect: CascadeEffect) => void;
}

export function CascadeTree({ data, onSelectEffect }: CascadeTreeProps) {
  const { trigger, triggerDomain, totalEffects, maxDepth, effects, generatedAt } = data;

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm" data-testid="cascade-tree">
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-700">
        <div className="flex items-center gap-2 mb-1">
          <GitBranch className="w-4 h-4 text-teal-500" />
          <span className="text-sm font-bold text-slate-700 dark:text-slate-200">Cascading Impact Analysis</span>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Trigger: <strong className="text-slate-700 dark:text-slate-200">{trigger}</strong>
          </span>
          <span
            className="text-[10px] px-1.5 py-0.5 rounded font-bold text-white"
            style={{ backgroundColor: DOMAIN_COLORS[triggerDomain] || "#94a3b8" }}
          >
            {triggerDomain}
          </span>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="flex items-center gap-4 px-4 py-2 bg-slate-50 dark:bg-slate-700/30 border-b border-slate-100 dark:border-slate-700 text-xs text-slate-500 dark:text-slate-400">
        <span data-testid="total-effects">{totalEffects} downstream effects</span>
        <span data-testid="max-depth">{maxDepth} levels deep</span>
        <span className="ml-auto">
          Generated: {new Date(generatedAt).toLocaleString("en-IN")}
        </span>
      </div>

      {/* Tree */}
      <div className="p-2 max-h-[600px] overflow-y-auto" data-testid="cascade-effects">
        {effects.length === 0 ? (
          <div className="text-center py-8" data-testid="no-effects">
            <AlertCircle className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
            <p className="text-sm text-slate-400">No cascading effects identified.</p>
          </div>
        ) : (
          effects.map((effect) => (
            <CascadeNode key={effect.id} effect={effect} onSelect={onSelectEffect} />
          ))
        )}
      </div>
    </div>
  );
}

// ── CausalChain (wrapper with trigger input + tree display) ──

interface CausalChainProps {
  data: CausalChainData | null;
  loading?: boolean;
  onTriggerAnalysis?: (query: string) => void;
  onSelectEffect?: (effect: CascadeEffect) => void;
}

export function CausalChain({ data, loading = false, onTriggerAnalysis, onSelectEffect }: CausalChainProps) {
  const [query, setQuery] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim() && onTriggerAnalysis) {
      onTriggerAnalysis(query.trim());
    }
  };

  return (
    <div className="space-y-4" data-testid="causal-chain">
      {/* Input */}
      {onTriggerAnalysis && (
        <form onSubmit={handleSubmit} className="flex gap-2">
          <label htmlFor="causal-query" className="sr-only">Impact analysis query</label>
          <input
            id="causal-query"
            type="text"
            placeholder="What is the impact of...?"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 px-4 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-200"
            data-testid="causal-query-input"
          />
          <button
            type="submit"
            disabled={!query.trim() || loading}
            className="px-4 py-2.5 bg-teal-500 text-white rounded-lg text-sm font-medium hover:bg-teal-700 disabled:opacity-50 flex items-center gap-1.5"
            data-testid="analyze-impact-btn"
          >
            <GitBranch className="w-3.5 h-3.5" />
            {loading ? "Analyzing..." : "Analyze Impact"}
          </button>
        </form>
      )}

      {/* Loading */}
      {loading && (
        <div className="text-center py-8" data-testid="causal-loading">
          <div className="w-8 h-8 border-3 border-teal-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm text-slate-500">Tracing cascading effects...</p>
        </div>
      )}

      {/* Result Tree */}
      {data && !loading && <CascadeTree data={data} onSelectEffect={onSelectEffect} />}
    </div>
  );
}

export default CausalChain;
