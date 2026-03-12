"use client";

import { MessageSquare, Sparkles } from "lucide-react";
import { AskTatvaBar } from "@/components/tatva/AskTatvaBar";
import { QueryResultPanel } from "@/components/tatva/QueryResultPanel";
import { useAskTatva } from "@/hooks/useAskTatva";

const EXAMPLE_QUERIES = [
  "Show all defense agreements between India and France",
  "What is the connection between Adani and Australia?",
  "Timeline of India-China relations 2020-2025",
  "Impact of CHIPS Act on Indian semiconductor industry",
  "Who are the key actors in the QUAD alliance?",
  "Show trade relationships between BRICS nations",
];

export default function AskTatvaPage() {
  const { result, ask, setQuery } = useAskTatva();

  return (
    <div className="p-4 space-y-6 max-w-[1000px] mx-auto min-h-screen">
      {/* Header */}
      <div className="text-center py-8">
        <div className="text-4xl mb-3">🔱</div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-2">Ask TATVA</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm max-w-md mx-auto">
          Ask questions about geopolitics, defense, economics, and more.
          TATVA translates your questions into knowledge graph queries and provides sourced answers.
        </p>
      </div>

      {/* Query Input */}
      <AskTatvaBar />

      {/* Result Panel */}
      {result ? (
        <QueryResultPanel result={result} />
      ) : (
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm p-8 text-center">
          <Sparkles className="w-12 h-12 text-slate-200 dark:text-slate-600 mx-auto mb-3" />
          <h3 className="text-slate-600 dark:text-slate-300 font-bold mb-2">
            Natural Language Query Engine
          </h3>
          <p className="text-slate-400 dark:text-slate-500 text-sm max-w-md mx-auto">
            Type a question above or click an example query below. TATVA will translate
            your question, query the knowledge graph, and provide sourced answers with confidence scores.
          </p>
        </div>
      )}

      {/* Example Queries */}
      <div>
        <h2 className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-3 uppercase tracking-wider flex items-center gap-2">
          <MessageSquare className="w-4 h-4" />
          Example Queries
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {EXAMPLE_QUERIES.map((query, i) => (
            <button
              key={i}
              onClick={() => {
                setQuery(query);
                ask(query);
              }}
              className="text-left p-4 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-teal-300 dark:hover:border-teal-700 hover:shadow-sm transition-all text-sm text-slate-600 dark:text-slate-300 hover:text-teal-700 dark:hover:text-teal-400"
            >
              &ldquo;{query}&rdquo;
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
