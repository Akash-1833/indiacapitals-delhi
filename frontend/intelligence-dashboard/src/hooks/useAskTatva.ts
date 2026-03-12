"use client";

import { useState, useCallback } from "react";
import { useDataContext } from "@/providers/DataContext";
import type { AskTatvaResponse, TatvaEntity } from "@/types/domain";

interface UseAskTatvaReturn {
  query: string;
  setQuery: (q: string) => void;
  result: AskTatvaResponse | null;
  loading: boolean;
  error: string | null;
  suggestions: TatvaEntity[];
  suggestionsLoading: boolean;
  ask: (question: string) => Promise<void>;
  autocomplete: (prefix: string) => Promise<void>;
  history: string[];
  clearResult: () => void;
}

/**
 * useAskTatva — Hook for the "Ask TATVA" NL query flow.
 *
 * Manages query state, autocomplete suggestions, LLM response,
 * and query history.
 */
export function useAskTatva(): UseAskTatvaReturn {
  const { provider } = useDataContext();
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<AskTatvaResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<TatvaEntity[]>([]);
  const [suggestionsLoading, setSuggestionsLoading] = useState(false);
  const [history, setHistory] = useState<string[]>([]);

  const ask = useCallback(
    async (question: string) => {
      if (!question.trim()) return;
      setLoading(true);
      setError(null);
      setSuggestions([]);
      try {
        const response = (await provider.askTatva(question)) as AskTatvaResponse;
        setResult(response);
        setHistory((prev) => {
          const next = [question, ...prev.filter((q) => q !== question)];
          return next.slice(0, 20); // keep last 20 queries
        });
      } catch (e) {
        setError(e instanceof Error ? e.message : "Query failed");
      } finally {
        setLoading(false);
      }
    },
    [provider]
  );

  const autocomplete = useCallback(
    async (prefix: string) => {
      if (prefix.length < 2) {
        setSuggestions([]);
        return;
      }
      setSuggestionsLoading(true);
      try {
        const results = (await provider.search(prefix)) as TatvaEntity[];
        setSuggestions(results.slice(0, 8));
      } catch {
        setSuggestions([]);
      } finally {
        setSuggestionsLoading(false);
      }
    },
    [provider]
  );

  const clearResult = useCallback(() => {
    setResult(null);
    setError(null);
  }, []);

  return {
    query,
    setQuery,
    result,
    loading,
    error,
    suggestions,
    suggestionsLoading,
    ask,
    autocomplete,
    history,
    clearResult,
  };
}
