/**
 * TATVA — PathFinder component.
 *
 * Allows users to select two entities and find connection paths between them.
 * "Show connection between Entity A and Entity B" → visual path with explanations.
 */

"use client";

import React, { useState, useCallback } from "react";
import { Search, Route, Loader2, X, ArrowRight } from "lucide-react";
import type { TatvaEntity } from "@/types/domain";

interface PathFinderProps {
  entities: TatvaEntity[];
  onFindPath: (fromId: string, toId: string) => void;
  loading?: boolean;
}

export function PathFinder({ entities, onFindPath, loading = false }: PathFinderProps) {
  const [fromQuery, setFromQuery] = useState("");
  const [toQuery, setToQuery] = useState("");
  const [fromEntity, setFromEntity] = useState<TatvaEntity | null>(null);
  const [toEntity, setToEntity] = useState<TatvaEntity | null>(null);
  const [showFromSuggestions, setShowFromSuggestions] = useState(false);
  const [showToSuggestions, setShowToSuggestions] = useState(false);

  const filterEntities = useCallback(
    (query: string, exclude?: string) => {
      if (!query.trim()) return [];
      const q = query.toLowerCase();
      return entities
        .filter(
          (e) =>
            e.id !== exclude &&
            (e.canonicalName.toLowerCase().includes(q) ||
              (e.aliases ?? []).some((a) => a.toLowerCase().includes(q)))
        )
        .slice(0, 8);
    },
    [entities]
  );

  const handleSelectFrom = (entity: TatvaEntity) => {
    setFromEntity(entity);
    setFromQuery(entity.canonicalName);
    setShowFromSuggestions(false);
  };

  const handleSelectTo = (entity: TatvaEntity) => {
    setToEntity(entity);
    setToQuery(entity.canonicalName);
    setShowToSuggestions(false);
  };

  const handleFind = () => {
    if (fromEntity && toEntity) {
      onFindPath(fromEntity.id, toEntity.id);
    }
  };

  const handleClear = () => {
    setFromEntity(null);
    setToEntity(null);
    setFromQuery("");
    setToQuery("");
  };

  const fromSuggestions = filterEntities(fromQuery, toEntity?.id);
  const toSuggestions = filterEntities(toQuery, fromEntity?.id);

  return (
    <div
      className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4 shadow-sm"
      data-testid="path-finder"
    >
      <div className="flex items-center gap-2 mb-4">
        <Route className="w-4 h-4 text-teal-500" />
        <h3 className="text-sm font-bold text-slate-700 dark:text-slate-200">Connection Finder</h3>
      </div>

      <div className="flex items-center gap-2">
        {/* From Entity */}
        <div className="relative flex-1">
          <label htmlFor="path-from" className="sr-only">From entity</label>
          <Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-400" />
          <input
            id="path-from"
            type="text"
            placeholder="From entity..."
            value={fromQuery}
            onChange={(e) => {
              setFromQuery(e.target.value);
              setFromEntity(null);
              setShowFromSuggestions(true);
            }}
            onFocus={() => setShowFromSuggestions(true)}
            onBlur={() => setTimeout(() => setShowFromSuggestions(false), 200)}
            className="w-full pl-8 pr-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-200 focus-visible:outline-2 focus-visible:outline-teal-500"
            data-testid="path-from-input"
          />
          {showFromSuggestions && fromSuggestions.length > 0 && (
            <ul className="absolute z-20 mt-1 w-full bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-lg shadow-lg max-h-48 overflow-y-auto" role="listbox" data-testid="from-suggestions">
              {fromSuggestions.map((e) => (
                <li key={e.id}>
                  <button
                    type="button"
                    onClick={() => handleSelectFrom(e)}
                    className="w-full text-left px-3 py-2 text-sm hover:bg-slate-50 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200"
                    role="option"
                  >
                    <span className="font-medium">{e.canonicalName}</span>
                    <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-500 text-slate-500 dark:text-slate-300">{e.type}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />

        {/* To Entity */}
        <div className="relative flex-1">
          <label htmlFor="path-to" className="sr-only">To entity</label>
          <Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-400" />
          <input
            id="path-to"
            type="text"
            placeholder="To entity..."
            value={toQuery}
            onChange={(e) => {
              setToQuery(e.target.value);
              setToEntity(null);
              setShowToSuggestions(true);
            }}
            onFocus={() => setShowToSuggestions(true)}
            onBlur={() => setTimeout(() => setShowToSuggestions(false), 200)}
            className="w-full pl-8 pr-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-200 focus-visible:outline-2 focus-visible:outline-teal-500"
            data-testid="path-to-input"
          />
          {showToSuggestions && toSuggestions.length > 0 && (
            <ul className="absolute z-20 mt-1 w-full bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-lg shadow-lg max-h-48 overflow-y-auto" role="listbox" data-testid="to-suggestions">
              {toSuggestions.map((e) => (
                <li key={e.id}>
                  <button
                    type="button"
                    onClick={() => handleSelectTo(e)}
                    className="w-full text-left px-3 py-2 text-sm hover:bg-slate-50 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200"
                    role="option"
                  >
                    <span className="font-medium">{e.canonicalName}</span>
                    <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-500 text-slate-500 dark:text-slate-300">{e.type}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Actions */}
        <button
          onClick={handleFind}
          disabled={!fromEntity || !toEntity || loading}
          className="px-4 py-2 bg-teal-500 text-white rounded-lg text-sm font-medium hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5 shrink-0"
          data-testid="find-path-btn"
        >
          {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Route className="w-3.5 h-3.5" />}
          Find Path
        </button>
        {(fromEntity || toEntity) && (
          <button onClick={handleClear} className="p-2 text-slate-400 hover:text-slate-600" aria-label="Clear selection" data-testid="clear-path-btn">
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}

export default PathFinder;
