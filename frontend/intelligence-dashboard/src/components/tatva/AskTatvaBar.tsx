"use client";

import { Search, Send, Loader2, X, Clock } from "lucide-react";
import { useState, useRef, useEffect, useCallback } from "react";
import { useAskTatva } from "@/hooks/useAskTatva";
import { EntitySuggestion } from "./EntitySuggestion";
import type { TatvaEntity } from "@/types/domain";

/**
 * AskTatvaBar — Prominent NL query input with autocomplete dropdown.
 *
 * Features:
 * - Entity autocomplete as user types (≥2 chars)
 * - Keyboard navigation (↑↓ + Enter + Escape)
 * - Query history dropdown when empty
 * - Submit via Enter or button click
 */
export function AskTatvaBar() {
  const {
    query,
    setQuery,
    suggestions,
    suggestionsLoading,
    loading,
    ask,
    autocomplete,
    history,
  } = useAskTatva();

  const [showDropdown, setShowDropdown] = useState(false);
  const [highlightIndex, setHighlightIndex] = useState(-1);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Debounced autocomplete
  const handleInputChange = useCallback(
    (value: string) => {
      setQuery(value);
      setHighlightIndex(-1);
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        if (value.trim().length >= 2) {
          autocomplete(value.trim());
          setShowDropdown(true);
        } else {
          setShowDropdown(false);
        }
      }, 250);
    },
    [setQuery, autocomplete]
  );

  const handleSubmit = useCallback(() => {
    if (!query.trim() || loading) return;
    setShowDropdown(false);
    ask(query.trim());
  }, [query, loading, ask]);

  const handleSuggestionClick = useCallback(
    (entity: TatvaEntity) => {
      setQuery(entity.canonicalName);
      setShowDropdown(false);
      ask(entity.canonicalName);
    },
    [setQuery, ask]
  );

  const handleHistoryClick = useCallback(
    (q: string) => {
      setQuery(q);
      setShowDropdown(false);
      ask(q);
    },
    [setQuery, ask]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Escape") {
        setShowDropdown(false);
        return;
      }
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        if (highlightIndex >= 0 && highlightIndex < suggestions.length) {
          handleSuggestionClick(suggestions[highlightIndex]);
        } else {
          handleSubmit();
        }
        return;
      }
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setHighlightIndex((prev) =>
          prev < suggestions.length - 1 ? prev + 1 : 0
        );
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setHighlightIndex((prev) =>
          prev > 0 ? prev - 1 : suggestions.length - 1
        );
        return;
      }
    },
    [highlightIndex, suggestions, handleSuggestionClick, handleSubmit]
  );

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(e.target as Node)
      ) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const showHistory = showDropdown && query.trim().length < 2 && history.length > 0;
  const showSuggestions = showDropdown && suggestions.length > 0 && query.trim().length >= 2;

  return (
    <div className="relative w-full">
      {/* Input Area */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm p-4">
        <div className="flex items-start gap-3">
          <Search className="w-5 h-5 text-slate-400 mt-1 flex-shrink-0" />
          <div className="flex-1">
            <textarea
              ref={inputRef}
              value={query}
              onChange={(e) => handleInputChange(e.target.value)}
              onFocus={() => {
                if (query.trim().length >= 2 && suggestions.length > 0) {
                  setShowDropdown(true);
                } else if (query.trim().length < 2 && history.length > 0) {
                  setShowDropdown(true);
                }
              }}
              onKeyDown={handleKeyDown}
              placeholder="Ask anything... e.g., 'What are India's defense partnerships in the Indo-Pacific?'"
              className="w-full bg-transparent text-sm text-slate-700 dark:text-slate-200 placeholder:text-slate-400 outline-none resize-none min-h-[60px]"
              aria-label="Ask TATVA a question"
              role="combobox"
              aria-expanded={showDropdown}
              aria-autocomplete="list"
              aria-controls="tatva-suggestions"
            />
          </div>
          {query && (
            <button
              onClick={() => {
                setQuery("");
                setShowDropdown(false);
              }}
              className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
              aria-label="Clear query"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={handleSubmit}
            disabled={loading || !query.trim()}
            className="flex items-center gap-2 px-4 py-2 bg-teal-500 text-white rounded-lg text-sm font-medium hover:bg-teal-700 transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Submit query"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
            Ask
          </button>
        </div>
      </div>

      {/* Autocomplete Dropdown */}
      {showSuggestions && (
        <div
          ref={dropdownRef}
          id="tatva-suggestions"
          role="listbox"
          className="absolute z-50 w-full mt-1 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-lg overflow-hidden"
        >
          <div className="px-3 py-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 dark:border-slate-700">
            Entity Suggestions
          </div>
          {suggestionsLoading ? (
            <div className="px-4 py-3 flex items-center gap-2 text-sm text-slate-400">
              <Loader2 className="w-4 h-4 animate-spin" />
              Searching...
            </div>
          ) : (
            suggestions.map((entity, i) => (
              <EntitySuggestion
                key={entity.id}
                entity={entity}
                onClick={handleSuggestionClick}
                isHighlighted={i === highlightIndex}
              />
            ))
          )}
        </div>
      )}

      {/* Query History Dropdown */}
      {showHistory && (
        <div
          ref={dropdownRef}
          className="absolute z-50 w-full mt-1 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-lg overflow-hidden"
        >
          <div className="px-3 py-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 dark:border-slate-700 flex items-center gap-1">
            <Clock className="w-3 h-3" />
            Recent Queries
          </div>
          {history.slice(0, 5).map((q, i) => (
            <button
              key={i}
              onClick={() => handleHistoryClick(q)}
              className="w-full text-left px-4 py-2.5 text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
            >
              {q}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
