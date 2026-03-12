"use client";

import { useState, useCallback } from "react";
import { Filter, RotateCcw, ZoomIn, ZoomOut, Maximize2 } from "lucide-react";
import type { DomainName, EntityType } from "@/types/domain";
import { DOMAIN_COLORS } from "@/types/domain";

export interface GraphFilterState {
  domains: DomainName[];
  entityTypes: EntityType[];
  minCredibility: number;
  maxDepth: number;
}

const ALL_DOMAINS: DomainName[] = ["Geopolitics", "Economics", "Defense", "Technology", "Climate", "Society"];
const ALL_TYPES: EntityType[] = ["PERSON", "ORGANIZATION", "LOCATION", "EVENT", "TECHNOLOGY", "RESOURCE", "DOCUMENT", "DATETIME", "METRIC"];

interface GraphControlsProps {
  filters: GraphFilterState;
  onFiltersChange: (f: GraphFilterState) => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFitView: () => void;
  onReset: () => void;
  layout: string;
  onLayoutChange: (layout: string) => void;
}

/**
 * GraphControls — Filter panel and toolbar for the graph explorer.
 */
export function GraphControls({
  filters,
  onFiltersChange,
  onZoomIn,
  onZoomOut,
  onFitView,
  onReset,
  layout,
  onLayoutChange,
}: GraphControlsProps) {
  const [showFilters, setShowFilters] = useState(false);

  const toggleDomain = useCallback(
    (domain: DomainName) => {
      const next = filters.domains.includes(domain)
        ? filters.domains.filter((d) => d !== domain)
        : [...filters.domains, domain];
      onFiltersChange({ ...filters, domains: next });
    },
    [filters, onFiltersChange]
  );

  const toggleType = useCallback(
    (type: EntityType) => {
      const next = filters.entityTypes.includes(type)
        ? filters.entityTypes.filter((t) => t !== type)
        : [...filters.entityTypes, type];
      onFiltersChange({ ...filters, entityTypes: next });
    },
    [filters, onFiltersChange]
  );

  return (
    <div className="flex flex-col gap-2">
      {/* Toolbar */}
      <div className="flex items-center gap-1 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-1 shadow-sm">
        <button onClick={onZoomIn} className="p-2 rounded hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300" aria-label="Zoom in" title="Zoom in">
          <ZoomIn className="w-4 h-4" />
        </button>
        <button onClick={onZoomOut} className="p-2 rounded hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300" aria-label="Zoom out" title="Zoom out">
          <ZoomOut className="w-4 h-4" />
        </button>
        <button onClick={onFitView} className="p-2 rounded hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300" aria-label="Fit view" title="Fit view">
          <Maximize2 className="w-4 h-4" />
        </button>
        <button onClick={onReset} className="p-2 rounded hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300" aria-label="Reset graph" title="Reset">
          <RotateCcw className="w-4 h-4" />
        </button>
        <div className="w-px h-6 bg-slate-200 dark:bg-slate-700 mx-1" />
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`p-2 rounded text-slate-600 dark:text-slate-300 ${showFilters ? "bg-teal-100 dark:bg-teal-900/30 text-teal-700" : "hover:bg-slate-100 dark:hover:bg-slate-700"}`}
          aria-label="Toggle filters"
          title="Filters"
        >
          <Filter className="w-4 h-4" />
        </button>
        <div className="w-px h-6 bg-slate-200 dark:bg-slate-700 mx-1" />
        {/* Layout selector */}
        <select
          value={layout}
          onChange={(e) => onLayoutChange(e.target.value)}
          className="text-[11px] bg-transparent text-slate-600 dark:text-slate-300 outline-none cursor-pointer px-1"
          aria-label="Graph layout"
        >
          <option value="cose">Force-Directed</option>
          <option value="breadthfirst">Hierarchical</option>
          <option value="circle">Radial</option>
          <option value="grid">Grid</option>
          <option value="concentric">Concentric</option>
        </select>
      </div>

      {/* Filter Panel */}
      {showFilters && (
        <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-3 shadow-sm space-y-3">
          {/* Domain Filters */}
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Domains</span>
            <div className="flex flex-wrap gap-1 mt-1">
              {ALL_DOMAINS.map((domain) => (
                <button
                  key={domain}
                  onClick={() => toggleDomain(domain)}
                  className={`text-[10px] font-bold px-2 py-1 rounded-full border transition-colors ${
                    filters.domains.includes(domain)
                      ? "text-white border-transparent"
                      : "text-slate-400 border-slate-200 dark:border-slate-600"
                  }`}
                  style={
                    filters.domains.includes(domain)
                      ? { backgroundColor: DOMAIN_COLORS[domain] }
                      : undefined
                  }
                >
                  {domain}
                </button>
              ))}
            </div>
          </div>

          {/* Type Filters */}
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Entity Types</span>
            <div className="flex flex-wrap gap-1 mt-1">
              {ALL_TYPES.map((type) => (
                <button
                  key={type}
                  onClick={() => toggleType(type)}
                  className={`text-[10px] font-bold px-2 py-1 rounded-full border transition-colors ${
                    filters.entityTypes.includes(type)
                      ? "bg-teal-500 text-white border-transparent"
                      : "text-slate-400 border-slate-200 dark:border-slate-600 hover:border-teal-300"
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* Credibility Slider */}
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Min Credibility: {filters.minCredibility.toFixed(1)}
            </span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.1}
              value={filters.minCredibility}
              onChange={(e) =>
                onFiltersChange({ ...filters, minCredibility: parseFloat(e.target.value) })
              }
              className="w-full mt-1 accent-teal-500"
              aria-label="Minimum credibility score"
            />
          </div>
        </div>
      )}
    </div>
  );
}

export const DEFAULT_FILTERS: GraphFilterState = {
  domains: ALL_DOMAINS,
  entityTypes: ALL_TYPES,
  minCredibility: 0,
  maxDepth: 3,
};
