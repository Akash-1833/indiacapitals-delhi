"use client";

import { useState } from "react";
import type { TatvaEntity, TatvaRelationship, SourceCitation } from "@/types/domain";
import { DOMAIN_COLORS, DOMAIN_ICONS, type DomainName } from "@/types/domain";
import { CredibilityGauge } from "./CredibilityGauge";
import { SourceList } from "./SourceList";
import { RelationshipList } from "./RelationshipList";
import { EntityTimeline, type TimelineEvent } from "./EntityTimeline";
import { Bookmark, BookmarkCheck, Bell, FileText, Eye, X } from "lucide-react";

interface EntityCardProps {
  entity: TatvaEntity;
  relationships?: TatvaRelationship[];
  sources?: SourceCitation[];
  timelineEvents?: TimelineEvent[];
  onClose?: () => void;
  onAddToWatchlist?: (entityId: string) => void;
  onGenerateReport?: (entityId: string) => void;
  onSetAlert?: (entityId: string) => void;
}

type TabName = "overview" | "sources" | "relationships" | "timeline";

/**
 * EntityCard — Rich entity detail panel per T3-F5 spec.
 * Sections: Header + credibility gauge, description, sources, relationships, timeline, actions.
 */
export function EntityCard({
  entity,
  relationships = [],
  sources = [],
  timelineEvents = [],
  onClose,
  onAddToWatchlist,
  onGenerateReport,
  onSetAlert,
}: EntityCardProps) {
  const [activeTab, setActiveTab] = useState<TabName>("overview");
  const [bookmarked, setBookmarked] = useState(false);

  const icon = DOMAIN_ICONS[entity.domain] ?? "📁";
  const domainColor = DOMAIN_COLORS[entity.domain as DomainName] ?? "#64748b";

  const tabs: { id: TabName; label: string; count?: number }[] = [
    { id: "overview", label: "Overview" },
    { id: "sources", label: "Sources", count: sources.length },
    { id: "relationships", label: "Relations", count: relationships.length },
    { id: "timeline", label: "Timeline", count: timelineEvents.length },
  ];

  return (
    <div
      className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-lg overflow-hidden"
      data-testid="entity-card"
    >
      {/* Header */}
      <div className="relative px-5 py-4 border-b border-slate-100 dark:border-slate-700">
        {/* Close button */}
        {onClose && (
          <button
            onClick={onClose}
            className="absolute top-3 right-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
            aria-label="Close entity card"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        <div className="flex items-start gap-4">
          {/* Credibility gauge */}
          <CredibilityGauge score={entity.credibilityScore} size="lg" />

          <div className="flex-1 min-w-0">
            {/* Entity name */}
            <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 truncate">
              {icon} {entity.canonicalName}
            </h2>

            {/* Badges */}
            <div className="flex items-center gap-2 mt-1.5">
              <span
                className="text-[10px] font-bold px-2 py-0.5 rounded-full text-white"
                style={{ backgroundColor: domainColor }}
              >
                {entity.domain}
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400">
                {entity.type}
              </span>
            </div>

            {/* Quick stats */}
            <div className="flex items-center gap-3 mt-2 text-[10px] text-slate-400">
              {entity.sourceCount !== undefined && <span>{entity.sourceCount} sources</span>}
              {entity.relationshipCount !== undefined && <span>{entity.relationshipCount} relations</span>}
              {entity.updatedAt && <span>Updated {entity.updatedAt}</span>}
            </div>
          </div>
        </div>

        {/* Aliases */}
        {entity.aliases && entity.aliases.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-3">
            {entity.aliases.map((alias) => (
              <span
                key={alias}
                className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400"
              >
                {alias}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-100 dark:border-slate-700">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 px-3 py-2 text-xs font-medium transition-colors ${
              activeTab === tab.id
                ? "text-teal-500 border-b-2 border-teal-500 bg-teal-50/50 dark:bg-teal-900/10"
                : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
            }`}
            role="tab"
            aria-selected={activeTab === tab.id}
          >
            {tab.label}
            {tab.count !== undefined && tab.count > 0 && (
              <span className="ml-1 text-[9px] bg-slate-200 dark:bg-slate-600 px-1 rounded">
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="p-4 max-h-[400px] overflow-y-auto">
        {activeTab === "overview" && (
          <div className="space-y-3">
            {entity.description ? (
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {entity.description}
              </p>
            ) : (
              <p className="text-sm text-slate-400 italic">No description available</p>
            )}

            {/* Quick preview of relationships */}
            {relationships.length > 0 && (
              <RelationshipList relationships={relationships} maxItems={3} />
            )}
          </div>
        )}

        {activeTab === "sources" && <SourceList sources={sources} />}

        {activeTab === "relationships" && (
          <RelationshipList relationships={relationships} maxItems={10} />
        )}

        {activeTab === "timeline" && <EntityTimeline events={timelineEvents} />}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 px-4 py-3 border-t border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50">
        <button
          onClick={() => {
            setBookmarked(!bookmarked);
            onAddToWatchlist?.(entity.id);
          }}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
            bookmarked
              ? "bg-teal-100 dark:bg-teal-900/30 text-teal-700"
              : "text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700"
          }`}
          aria-label={bookmarked ? "Remove from watchlist" : "Add to watchlist"}
          data-testid="watchlist-btn"
        >
          {bookmarked ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
          {bookmarked ? "Watching" : "Watch"}
        </button>
        <button
          onClick={() => onGenerateReport?.(entity.id)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
          aria-label="Generate report"
        >
          <FileText className="w-3.5 h-3.5" />
          Report
        </button>
        <button
          onClick={() => onSetAlert?.(entity.id)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
          aria-label="Set alert"
        >
          <Bell className="w-3.5 h-3.5" />
          Alert
        </button>
      </div>
    </div>
  );
}
