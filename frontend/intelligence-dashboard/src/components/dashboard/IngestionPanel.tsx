/**
 * TATVA — IngestionPanel component.
 *
 * Allows adding RSS feed URLs, triggering ingestion, and monitoring pipeline status.
 * Shows real-time pipeline stages: Fetch → NLP → Graph → Search Index.
 */

"use client";

import React, { useState } from "react";
import {
  Plus,
  Rss,
  Play,
  CheckCircle,
  XCircle,
  Loader2,
  ArrowRight,
  Trash2,
  ExternalLink,
} from "lucide-react";

// ── Types ──

export interface RssSource {
  id: string;
  name: string;
  url: string;
  tier: number;
  status: "active" | "inactive" | "error";
  lastFetch?: string;
  articleCount: number;
}

export type PipelineStage = "FETCHING" | "NLP_PROCESSING" | "GRAPH_WRITING" | "INDEX_UPDATING" | "COMPLETE" | "FAILED";

export interface PipelineRun {
  id: string;
  sourceId: string;
  sourceName: string;
  stage: PipelineStage;
  articlesProcessed: number;
  entitiesExtracted: number;
  startedAt: string;
  completedAt?: string;
  error?: string;
}

const STAGE_CONFIG: Record<PipelineStage, { label: string; color: string; icon: React.ReactNode }> = {
  FETCHING: { label: "Fetching articles", color: "text-blue-600", icon: <Rss className="w-3.5 h-3.5" /> },
  NLP_PROCESSING: { label: "NLP processing", color: "text-purple-600", icon: <Loader2 className="w-3.5 h-3.5 animate-spin" /> },
  GRAPH_WRITING: { label: "Writing to graph", color: "text-teal-500", icon: <Loader2 className="w-3.5 h-3.5 animate-spin" /> },
  INDEX_UPDATING: { label: "Updating search index", color: "text-amber-600", icon: <Loader2 className="w-3.5 h-3.5 animate-spin" /> },
  COMPLETE: { label: "Complete", color: "text-emerald-600", icon: <CheckCircle className="w-3.5 h-3.5" /> },
  FAILED: { label: "Failed", color: "text-red-600", icon: <XCircle className="w-3.5 h-3.5" /> },
};

const STAGES_ORDER: PipelineStage[] = ["FETCHING", "NLP_PROCESSING", "GRAPH_WRITING", "INDEX_UPDATING", "COMPLETE"];

// ── PipelineStatusBar ──

interface PipelineStatusBarProps {
  run: PipelineRun;
}

export function PipelineStatusBar({ run }: PipelineStatusBarProps) {
  const currentIdx = STAGES_ORDER.indexOf(run.stage);

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4 shadow-sm" data-testid={`pipeline-run-${run.id}`}>
      {/* Source + Meta */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Rss className="w-3.5 h-3.5 text-teal-500" />
          <span className="text-sm font-bold text-slate-800 dark:text-slate-200">{run.sourceName}</span>
        </div>
        <div className="flex items-center gap-3 text-[10px] text-slate-400">
          <span>{run.articlesProcessed} articles</span>
          <span>{run.entitiesExtracted} entities</span>
        </div>
      </div>

      {/* Stage Progress */}
      <div className="flex items-center gap-1" data-testid="pipeline-stages">
        {STAGES_ORDER.slice(0, -1).map((stage, idx) => {
          const isActive = stage === run.stage;
          const isComplete = idx < currentIdx;
          const isFailed = run.stage === "FAILED" && idx === currentIdx;
          const cfg = STAGE_CONFIG[stage];

          return (
            <React.Fragment key={stage}>
              <div
                className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-bold ${
                  isActive
                    ? `${cfg.color} bg-slate-50 dark:bg-slate-700`
                    : isComplete
                      ? "text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20"
                      : isFailed
                        ? "text-red-600 bg-red-50 dark:bg-red-900/20"
                        : "text-slate-300 dark:text-slate-600"
                }`}
                data-testid={`stage-${stage.toLowerCase()}`}
              >
                {isComplete ? <CheckCircle className="w-3 h-3" /> : isActive ? cfg.icon : null}
                {cfg.label}
              </div>
              {idx < STAGES_ORDER.length - 2 && (
                <ArrowRight className={`w-3 h-3 shrink-0 ${isComplete ? "text-emerald-400" : "text-slate-300"}`} />
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* Error message */}
      {run.stage === "FAILED" && run.error && (
        <div className="mt-2 p-2 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-xs text-red-600" data-testid="pipeline-error">
          {run.error}
        </div>
      )}

      {/* Completion */}
      {run.stage === "COMPLETE" && (
        <div className="mt-2 flex items-center gap-2 text-xs text-emerald-600" data-testid="pipeline-complete">
          <CheckCircle className="w-3.5 h-3.5" />
          Pipeline complete — {run.entitiesExtracted} entities added to graph.
          {run.completedAt && (
            <span className="text-slate-400 ml-auto">
              {Math.round((new Date(run.completedAt).getTime() - new Date(run.startedAt).getTime()) / 1000)}s
            </span>
          )}
        </div>
      )}
    </div>
  );
}

// ── IngestionPanel ──

interface IngestionPanelProps {
  sources: RssSource[];
  pipelineRuns: PipelineRun[];
  onAddSource: (name: string, url: string, tier: number) => void;
  onRemoveSource: (id: string) => void;
  onTriggerIngestion: (sourceId: string) => void;
}

export function IngestionPanel({
  sources,
  pipelineRuns,
  onAddSource,
  onRemoveSource,
  onTriggerIngestion,
}: IngestionPanelProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState("");
  const [newUrl, setNewUrl] = useState("");
  const [newTier, setNewTier] = useState(2);

  const handleAdd = () => {
    if (newName.trim() && newUrl.trim()) {
      onAddSource(newName.trim(), newUrl.trim(), newTier);
      setNewName("");
      setNewUrl("");
      setNewTier(2);
      setShowAddForm(false);
    }
  };

  const activeRuns = pipelineRuns.filter((r) => r.stage !== "COMPLETE" && r.stage !== "FAILED");
  const recentRuns = pipelineRuns.filter((r) => r.stage === "COMPLETE" || r.stage === "FAILED").slice(0, 5);

  return (
    <div className="space-y-4" data-testid="ingestion-panel">
      {/* Sources Table */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-slate-700">
          <h3 className="text-sm font-bold text-slate-700 dark:text-slate-200">Data Sources</h3>
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-teal-500 text-white rounded-lg text-xs font-medium hover:bg-teal-700"
            data-testid="add-source-btn"
          >
            <Plus className="w-3 h-3" /> Add Source
          </button>
        </div>

        {/* Add Source Form */}
        {showAddForm && (
          <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-700/30 space-y-2" data-testid="add-source-form">
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Source name"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="flex-1 px-3 py-1.5 text-sm rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-200"
                data-testid="source-name-input"
              />
              <select
                value={newTier}
                onChange={(e) => setNewTier(Number(e.target.value))}
                className="px-3 py-1.5 text-sm rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-200"
                data-testid="source-tier-select"
                aria-label="Source reliability tier"
              >
                <option value={1}>Tier 1 — Highest</option>
                <option value={2}>Tier 2 — High</option>
                <option value={3}>Tier 3 — Medium</option>
                <option value={4}>Tier 4 — Low</option>
                <option value={5}>Tier 5 — Lowest</option>
              </select>
            </div>
            <div className="flex gap-2">
              <input
                type="url"
                placeholder="RSS feed URL"
                value={newUrl}
                onChange={(e) => setNewUrl(e.target.value)}
                className="flex-1 px-3 py-1.5 text-sm rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-200"
                data-testid="source-url-input"
              />
              <button
                onClick={handleAdd}
                disabled={!newName.trim() || !newUrl.trim()}
                className="px-4 py-1.5 bg-teal-500 text-white rounded-lg text-xs font-medium hover:bg-teal-700 disabled:opacity-50"
                data-testid="submit-source-btn"
              >
                Add
              </button>
            </div>
          </div>
        )}

        {/* Sources List */}
        <div className="divide-y divide-slate-100 dark:divide-slate-700" data-testid="sources-list">
          {sources.map((source) => (
            <div key={source.id} className="flex items-center justify-between px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors" data-testid={`source-${source.id}`}>
              <div className="flex items-center gap-3">
                <div className={`w-2 h-2 rounded-full ${source.status === "active" ? "bg-emerald-500" : source.status === "error" ? "bg-red-500" : "bg-slate-300"}`} />
                <div>
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-200">{source.name}</p>
                  <p className="text-[10px] text-slate-400 flex items-center gap-1">
                    <ExternalLink className="w-2.5 h-2.5" /> {source.url}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-slate-400">{source.articleCount} articles</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-600 text-slate-500 dark:text-slate-400 font-bold">
                  T{source.tier}
                </span>
                <button
                  onClick={() => onTriggerIngestion(source.id)}
                  className="p-1.5 rounded-lg text-teal-500 hover:bg-teal-50 dark:hover:bg-teal-900/20"
                  aria-label={`Trigger ingestion for ${source.name}`}
                  data-testid={`trigger-${source.id}`}
                >
                  <Play className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => onRemoveSource(source.id)}
                  className="p-1.5 rounded-lg text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20"
                  aria-label={`Remove ${source.name}`}
                  data-testid={`remove-${source.id}`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
          {sources.length === 0 && (
            <div className="px-4 py-8 text-center text-sm text-slate-400" data-testid="no-sources">
              No data sources configured. Click &ldquo;Add Source&rdquo; to get started.
            </div>
          )}
        </div>
      </div>

      {/* Active Pipeline Runs */}
      {activeRuns.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Active Pipelines ({activeRuns.length})</h4>
          {activeRuns.map((run) => (
            <PipelineStatusBar key={run.id} run={run} />
          ))}
        </div>
      )}

      {/* Recent Runs */}
      {recentRuns.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Recent Runs</h4>
          {recentRuns.map((run) => (
            <PipelineStatusBar key={run.id} run={run} />
          ))}
        </div>
      )}
    </div>
  );
}

export default IngestionPanel;
