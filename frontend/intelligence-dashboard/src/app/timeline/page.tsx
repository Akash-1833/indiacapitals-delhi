/**
 * TATVA — Timeline Page.
 *
 * Interactive temporal view showing how entity relationships evolve over time.
 * Features a timeline slider with play/pause and a filtered graph view.
 */

"use client";

import React, { useState, useMemo, useCallback } from "react";
import { Clock, Globe, Filter } from "lucide-react";
import { useDataContext } from "@/providers/DataContext";
import { TimelineSlider } from "@/components/graph/TimelineSlider";
import { TemporalGraph } from "@/components/graph/TemporalGraph";
import type { TatvaEntity, TatvaRelationship, DomainName } from "@/types/domain";
import { DOMAIN_COLORS } from "@/types/domain";

// ── Mock temporal data for demo ──

const TEMPORAL_RELATIONSHIPS: TatvaRelationship[] = [
  { id: "tr001", sourceId: "e001", sourceName: "India", targetId: "e006", targetName: "China", type: "DISPUTES_WITH", description: "LAC border dispute escalation", credibilityScore: 0.92, validFrom: "2020-06-15" },
  { id: "tr002", sourceId: "e001", sourceName: "India", targetId: "e007", targetName: "QUAD", type: "MEMBER_OF", description: "India joined QUAD Leaders' Summit", credibilityScore: 0.95, validFrom: "2021-03-12" },
  { id: "tr003", sourceId: "e003", sourceName: "DRDO", targetId: "e004", targetName: "INS Arighat", type: "DEVELOPS", description: "DRDO technology for Arighat submarine", credibilityScore: 0.88, validFrom: "2021-06-01" },
  { id: "tr004", sourceId: "e001", sourceName: "India", targetId: "e006", targetName: "China", type: "NEGOTIATES_WITH", description: "LAC disengagement talks", credibilityScore: 0.85, validFrom: "2022-01-15" },
  { id: "tr005", sourceId: "e005", sourceName: "CHIPS Act", targetId: "e001", targetName: "India", type: "IMPACTS", description: "CHIPS Act affects India semiconductor plans", credibilityScore: 0.90, validFrom: "2022-08-09" },
  { id: "tr006", sourceId: "e002", sourceName: "Narendra Modi", targetId: "e001", targetName: "India", type: "LEADS", description: "PM Modi continues leading India", credibilityScore: 0.98, validFrom: "2014-05-26" },
  { id: "tr007", sourceId: "e008", sourceName: "Adani Group", targetId: "e001", targetName: "India", type: "INVESTS_IN", description: "Adani infrastructure investments", credibilityScore: 0.82, validFrom: "2023-03-01" },
  { id: "tr008", sourceId: "e001", sourceName: "India", targetId: "e010", targetName: "Paris Climate Agreement", type: "COMMITS_TO", description: "India's net-zero 2070 pledge", credibilityScore: 0.94, validFrom: "2021-11-01" },
  { id: "tr009", sourceId: "e009", sourceName: "Rafale", targetId: "e001", targetName: "India", type: "DEPLOYED_IN", description: "Rafale jets deployed in IAF", credibilityScore: 0.93, validFrom: "2020-07-29" },
  { id: "tr010", sourceId: "e001", sourceName: "India", targetId: "e006", targetName: "China", type: "TRADES_WITH", description: "Bilateral trade continues despite tensions", credibilityScore: 0.87, validFrom: "2020-01-01" },
  { id: "tr011", sourceId: "e007", sourceName: "QUAD", targetId: "e006", targetName: "China", type: "MONITORS", description: "QUAD monitoring Indo-Pacific activities", credibilityScore: 0.86, validFrom: "2023-05-20" },
  { id: "tr012", sourceId: "e004", sourceName: "INS Arighat", targetId: "e001", targetName: "India", type: "DEPLOYED_IN", description: "INS Arighat commissioned into Indian Navy", credibilityScore: 0.91, validFrom: "2024-08-29" },
];

const EVENT_DATES = [
  "2020-06-15", // Galwan clash
  "2021-03-12", // QUAD summit
  "2022-08-09", // CHIPS Act signed
  "2023-05-20", // QUAD Hiroshima
  "2024-08-29", // INS Arighat
];

export default function TimelinePage() {
  const { provider } = useDataContext();
  const [entities, setEntities] = useState<TatvaEntity[]>([]);
  const [currentDate, setCurrentDate] = useState("2023-01-01");
  const [selectedEntity, setSelectedEntity] = useState<TatvaEntity | null>(null);
  const [domainFilter, setDomainFilter] = useState<DomainName | "all">("all");
  const [loaded, setLoaded] = useState(false);

  // Load entities
  React.useEffect(() => {
    provider.getEntities().then((data) => {
      setEntities(data as TatvaEntity[]);
      setLoaded(true);
    });
  }, [provider]);

  // Filter relationships by domain
  const filteredRelationships = useMemo(() => {
    if (domainFilter === "all") return TEMPORAL_RELATIONSHIPS;
    return TEMPORAL_RELATIONSHIPS.filter((r) => {
      const sourceEntity = entities.find((e) => e.id === r.sourceId);
      const targetEntity = entities.find((e) => e.id === r.targetId);
      return sourceEntity?.domain === domainFilter || targetEntity?.domain === domainFilter;
    });
  }, [domainFilter, entities]);

  const handleDateChange = useCallback((date: string) => {
    setCurrentDate(date);
  }, []);

  if (!loaded) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="w-8 h-8 border-3 border-teal-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4 max-w-[1600px] mx-auto min-h-screen" data-testid="timeline-page">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-teal-500" />
          <h2 className="text-sm font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider">Temporal Intelligence View</h2>
        </div>

        {/* Domain Filter */}
        <div className="flex items-center gap-2">
          <Filter className="w-3.5 h-3.5 text-slate-400" />
          <select
            value={domainFilter}
            onChange={(e) => setDomainFilter(e.target.value as DomainName | "all")}
            className="text-xs px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200"
            aria-label="Filter by domain"
            data-testid="domain-filter"
          >
            <option value="all">All Domains</option>
            {(Object.keys(DOMAIN_COLORS) as DomainName[]).map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Timeline Slider */}
      <TimelineSlider
        startDate="2020-01-01"
        endDate="2026-03-12"
        currentDate={currentDate}
        onDateChange={handleDateChange}
        eventDates={EVENT_DATES}
      />

      {/* Temporal Graph */}
      <TemporalGraph
        entities={entities}
        relationships={filteredRelationships}
        currentDate={currentDate}
        onEntityClick={setSelectedEntity}
      />

      {/* Selected Entity Detail */}
      {selectedEntity && (
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4 shadow-sm" data-testid="selected-entity-panel">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-teal-500" />
              <span className="text-sm font-bold text-slate-800 dark:text-slate-200">{selectedEntity.canonicalName}</span>
              <span
                className="text-[10px] px-1.5 py-0.5 rounded font-bold text-white"
                style={{ backgroundColor: DOMAIN_COLORS[selectedEntity.domain] || "#94a3b8" }}
              >
                {selectedEntity.domain}
              </span>
            </div>
            <button
              onClick={() => setSelectedEntity(null)}
              className="text-xs text-slate-400 hover:text-slate-600"
              aria-label="Close entity panel"
            >
              ✕
            </button>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">{selectedEntity.description}</p>
          <div className="flex items-center gap-3 mt-2 text-[10px] text-slate-400">
            <span>{selectedEntity.type}</span>
            <span>Credibility: {(selectedEntity.credibilityScore * 100).toFixed(0)}%</span>
            <span>{selectedEntity.relationshipCount ?? 0} relationships</span>
          </div>
        </div>
      )}
    </div>
  );
}
