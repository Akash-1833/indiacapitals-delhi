"use client";

import { useState, useCallback } from "react";
import { Database } from "lucide-react";
import {
  IngestionPanel,
  type RssSource,
  type PipelineRun,
} from "@/components/dashboard/IngestionPanel";

const INITIAL_SOURCES: RssSource[] = [
  { id: "src-001", name: "Reuters", url: "https://feeds.reuters.com/reuters/worldNews", tier: 1, status: "active", lastFetch: "2 min ago", articleCount: 1247 },
  { id: "src-002", name: "Press Trust of India", url: "https://feeds.ptinews.com/rss", tier: 1, status: "active", lastFetch: "5 min ago", articleCount: 892 },
  { id: "src-003", name: "The Hindu", url: "https://www.thehindu.com/news/feeder/default.rss", tier: 2, status: "active", lastFetch: "8 min ago", articleCount: 634 },
  { id: "src-004", name: "NDTV", url: "https://feeds.feedburner.com/ndtvnews-top-stories", tier: 2, status: "active", lastFetch: "3 min ago", articleCount: 521 },
  { id: "src-005", name: "Al Jazeera", url: "https://www.aljazeera.com/xml/rss/all.xml", tier: 2, status: "active", lastFetch: "12 min ago", articleCount: 445 },
  { id: "src-006", name: "Twitter/X API", url: "https://api.twitter.com/v2/feed", tier: 5, status: "inactive", articleCount: 0 },
];

const INITIAL_RUNS: PipelineRun[] = [
  { id: "run-001", sourceId: "src-001", sourceName: "Reuters", stage: "COMPLETE", articlesProcessed: 42, entitiesExtracted: 128, startedAt: "2025-03-09T14:00:00Z", completedAt: "2025-03-09T14:01:30Z" },
  { id: "run-002", sourceId: "src-002", sourceName: "PTI", stage: "GRAPH_WRITING", articlesProcessed: 18, entitiesExtracted: 54, startedAt: "2025-03-09T14:02:00Z" },
];

let nextId = 7;

export default function SourcesPage() {
  const [sources, setSources] = useState<RssSource[]>(INITIAL_SOURCES);
  const [runs, setRuns] = useState<PipelineRun[]>(INITIAL_RUNS);

  const handleAddSource = useCallback((name: string, url: string, tier: number) => {
    const newSource: RssSource = {
      id: `src-${String(nextId++).padStart(3, "0")}`,
      name,
      url,
      tier,
      status: "active",
      articleCount: 0,
    };
    setSources((prev) => [...prev, newSource]);
  }, []);

  const handleRemoveSource = useCallback((id: string) => {
    setSources((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const handleTriggerIngestion = useCallback((sourceId: string) => {
    const source = sources.find((s) => s.id === sourceId);
    if (!source) return;
    const newRun: PipelineRun = {
      id: `run-${Date.now()}`,
      sourceId,
      sourceName: source.name,
      stage: "FETCHING",
      articlesProcessed: 0,
      entitiesExtracted: 0,
      startedAt: new Date().toISOString(),
    };
    setRuns((prev) => [newRun, ...prev]);
  }, [sources]);

  return (
    <div className="p-4 space-y-4 max-w-[1600px] mx-auto min-h-screen">
      <div className="flex items-center gap-2 mb-2">
        <Database className="w-4 h-4 text-teal-500" />
        <h2 className="text-sm font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider">Data Sources & Ingestion</h2>
      </div>

      <IngestionPanel
        sources={sources}
        pipelineRuns={runs}
        onAddSource={handleAddSource}
        onRemoveSource={handleRemoveSource}
        onTriggerIngestion={handleTriggerIngestion}
      />
    </div>
  );
}
