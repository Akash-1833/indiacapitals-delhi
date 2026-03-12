/**
 * TATVA — ReportGenerator component.
 *
 * Generates intelligence briefs as PDF with 7 sections:
 * 1. Classification header
 * 2. Executive summary (LLM-generated)
 * 3. Key entities table
 * 4. Relationship map (embedded graph image)
 * 5. Timeline of events
 * 6. Credibility assessment
 * 7. Source bibliography
 */

"use client";

import React, { useState } from "react";
import {
  FileText,
  Download,
  Loader2,
  Shield,
  Users,
  GitBranch,
  Clock,
  BookOpen,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import type { TatvaEntity, SourceCitation, DomainName } from "@/types/domain";
import { DOMAIN_COLORS } from "@/types/domain";

// ── Types ──

export type ReportType = "DIS" | "WTA" | "MDR" | "FLASH" | "BRIEF" | "SCENARIO";

export interface ReportRequest {
  type: ReportType;
  title: string;
  domain?: DomainName;
  entityIds?: string[];
  dateRange?: { from: string; to: string };
}

export interface GeneratedReport {
  id: string;
  type: ReportType;
  title: string;
  classification: string;
  generatedAt: string;
  generatedBy: string;
  sections: {
    executiveSummary: string;
    keyEntities: TatvaEntity[];
    relationships: { source: string; target: string; type: string; description: string }[];
    timeline: { date: string; event: string }[];
    credibilityAssessment: { overallScore: number; breakdown: string };
    sources: SourceCitation[];
  };
}

const REPORT_TYPE_META: Record<ReportType, { label: string; icon: string; description: string }> = {
  DIS: { label: "Daily Intelligence Summary", icon: "📋", description: "One-page brief on today's key developments" },
  WTA: { label: "Weekly Threat Assessment", icon: "🎯", description: "Emerging threats ranked by severity" },
  MDR: { label: "Monthly Domain Report", icon: "📊", description: "Deep dive into a selected domain" },
  FLASH: { label: "Flash Report", icon: "⚡", description: "Critical event — immediate attention" },
  BRIEF: { label: "Intelligence Brief", icon: "📝", description: "Executive summary with key findings" },
  SCENARIO: { label: "Scenario Analysis", icon: "🔮", description: "Cascading impact assessment" },
};

// ── Report Type Selector ──

interface ReportTypeSelectorProps {
  selected: ReportType;
  onSelect: (type: ReportType) => void;
}

function ReportTypeSelector({ selected, onSelect }: ReportTypeSelectorProps) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-2" data-testid="report-type-selector">
      {(Object.entries(REPORT_TYPE_META) as [ReportType, typeof REPORT_TYPE_META[ReportType]][]).map(([type, meta]) => (
        <button
          key={type}
          onClick={() => onSelect(type)}
          className={`p-3 rounded-lg border text-left transition-all ${
            selected === type
              ? "border-teal-500 bg-teal-50 dark:bg-teal-900/20 shadow-sm"
              : "border-slate-200 dark:border-slate-600 hover:border-slate-300"
          }`}
          data-testid={`report-type-${type}`}
        >
          <span className="text-lg">{meta.icon}</span>
          <p className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-1">{meta.label}</p>
          <p className="text-[10px] text-slate-400 mt-0.5">{meta.description}</p>
        </button>
      ))}
    </div>
  );
}

// ── Report Preview ──

interface ReportPreviewProps {
  report: GeneratedReport;
  onDownload?: (format: "pdf" | "docx" | "md") => void;
}

export function ReportPreview({ report, onDownload }: ReportPreviewProps) {
  const { sections } = report;

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm" data-testid="report-preview">
      {/* Classification Header */}
      <div className="bg-slate-900 text-white px-4 py-2 rounded-t-xl text-center" data-testid="classification-header">
        <p className="text-xs font-mono font-bold tracking-wider">
          CLASSIFICATION: {report.classification} | TATVA SYSTEM
        </p>
        <p className="text-[10px] font-mono text-slate-400 mt-0.5">
          Generated: {new Date(report.generatedAt).toISOString()} | User: {report.generatedBy} | Report ID: {report.id}
        </p>
      </div>

      {/* Title */}
      <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase">{REPORT_TYPE_META[report.type]?.label || report.type}</p>
            <h2 className="text-lg font-bold text-slate-800 dark:text-slate-200">{report.title}</h2>
          </div>
          {onDownload && (
            <div className="flex gap-1.5">
              {(["pdf", "docx", "md"] as const).map((fmt) => (
                <button
                  key={fmt}
                  onClick={() => onDownload(fmt)}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-1"
                  data-testid={`download-${fmt}`}
                >
                  <Download className="w-3 h-3" /> {fmt.toUpperCase()}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Section 1: Executive Summary */}
      <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700" data-testid="section-summary">
        <h3 className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1.5 mb-2">
          <FileText className="w-3.5 h-3.5" /> 1. Executive Summary
        </h3>
        <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{sections.executiveSummary}</p>
      </div>

      {/* Section 2: Key Entities */}
      <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700" data-testid="section-entities">
        <h3 className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1.5 mb-2">
          <Users className="w-3.5 h-3.5" /> 2. Key Entities ({sections.keyEntities.length})
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-700">
                <th className="text-left py-1.5 text-slate-500 font-bold">Entity</th>
                <th className="text-left py-1.5 text-slate-500 font-bold">Type</th>
                <th className="text-left py-1.5 text-slate-500 font-bold">Domain</th>
                <th className="text-right py-1.5 text-slate-500 font-bold">Credibility</th>
              </tr>
            </thead>
            <tbody>
              {sections.keyEntities.map((entity) => (
                <tr key={entity.id} className="border-b border-slate-50 dark:border-slate-700/50">
                  <td className="py-1.5 font-medium text-slate-800 dark:text-slate-200">{entity.canonicalName}</td>
                  <td className="py-1.5 text-slate-500">{entity.type}</td>
                  <td className="py-1.5">
                    <span
                      className="text-[9px] px-1.5 py-0.5 rounded font-bold text-white"
                      style={{ backgroundColor: DOMAIN_COLORS[entity.domain] || "#94a3b8" }}
                    >
                      {entity.domain}
                    </span>
                  </td>
                  <td className="py-1.5 text-right font-bold">{(entity.credibilityScore * 100).toFixed(0)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Section 3: Relationships */}
      <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700" data-testid="section-relationships">
        <h3 className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1.5 mb-2">
          <GitBranch className="w-3.5 h-3.5" /> 3. Key Relationships
        </h3>
        <div className="space-y-1.5">
          {sections.relationships.map((rel, idx) => (
            <div key={idx} className="flex items-center gap-2 text-xs p-2 rounded-lg bg-slate-50 dark:bg-slate-700/50">
              <span className="font-medium text-slate-700 dark:text-slate-200">{rel.source}</span>
              <span className="px-1.5 py-0.5 rounded bg-teal-100 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300 text-[10px] font-bold">
                {rel.type.replace(/_/g, " ")}
              </span>
              <span className="font-medium text-slate-700 dark:text-slate-200">{rel.target}</span>
              {rel.description && <span className="text-slate-400 ml-auto truncate max-w-[200px]">— {rel.description}</span>}
            </div>
          ))}
        </div>
      </div>

      {/* Section 4: Timeline */}
      <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700" data-testid="section-timeline">
        <h3 className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1.5 mb-2">
          <Clock className="w-3.5 h-3.5" /> 4. Timeline
        </h3>
        <div className="space-y-1">
          {sections.timeline.map((item, idx) => (
            <div key={idx} className="flex items-start gap-2 text-xs">
              <span className="text-slate-400 font-mono shrink-0 w-20">{item.date}</span>
              <span className="text-slate-700 dark:text-slate-300">{item.event}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Section 5: Credibility Assessment */}
      <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700" data-testid="section-credibility">
        <h3 className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1.5 mb-2">
          <Shield className="w-3.5 h-3.5" /> 5. Credibility Assessment
        </h3>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            {sections.credibilityAssessment.overallScore >= 0.7 ? (
              <CheckCircle className="w-5 h-5 text-emerald-500" />
            ) : (
              <AlertCircle className="w-5 h-5 text-amber-500" />
            )}
            <span className="text-lg font-bold text-slate-800 dark:text-slate-200">
              {(sections.credibilityAssessment.overallScore * 100).toFixed(0)}%
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">{sections.credibilityAssessment.breakdown}</p>
        </div>
      </div>

      {/* Section 6: Sources */}
      <div className="px-6 py-4" data-testid="section-sources">
        <h3 className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1.5 mb-2">
          <BookOpen className="w-3.5 h-3.5" /> 6. Source Bibliography ({sections.sources.length})
        </h3>
        <ol className="space-y-1 list-decimal list-inside">
          {sections.sources.map((source, idx) => (
            <li key={idx} className="text-xs text-slate-600 dark:text-slate-400">
              <span className="font-medium">{source.sourceName}</span>
              <span className="text-[10px] ml-1 px-1 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-slate-500">T{source.sourceTier}</span>
              {source.publicationDate && <span className="ml-1 text-slate-400">({source.publicationDate})</span>}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

// ── Main ReportGenerator component ──

interface ReportGeneratorProps {
  entities: TatvaEntity[];
  onGenerate: (request: ReportRequest) => Promise<GeneratedReport>;
  onDownload?: (report: GeneratedReport, format: "pdf" | "docx" | "md") => void;
}

export function ReportGenerator({ entities, onGenerate, onDownload }: ReportGeneratorProps) {
  const [reportType, setReportType] = useState<ReportType>("BRIEF");
  const [title, setTitle] = useState("");
  const [selectedEntityIds, setSelectedEntityIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<GeneratedReport | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!title.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const result = await onGenerate({
        type: reportType,
        title: title.trim(),
        entityIds: selectedEntityIds.length > 0 ? selectedEntityIds : undefined,
      });
      setReport(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate report");
    } finally {
      setLoading(false);
    }
  };

  const toggleEntity = (id: string) => {
    setSelectedEntityIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  return (
    <div className="space-y-4" data-testid="report-generator">
      {/* Report Type Selection */}
      <ReportTypeSelector selected={reportType} onSelect={setReportType} />

      {/* Title Input */}
      <div>
        <label htmlFor="report-title" className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1 block">
          Report Title
        </label>
        <input
          id="report-title"
          type="text"
          placeholder="e.g., India-China Relations Q1 2026"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full px-4 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-200"
          data-testid="report-title-input"
        />
      </div>

      {/* Entity Selection */}
      <div>
        <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1.5">
          Include Entities ({selectedEntityIds.length} selected)
        </p>
        <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto" data-testid="entity-selection">
          {entities.map((entity) => (
            <button
              key={entity.id}
              onClick={() => toggleEntity(entity.id)}
              className={`text-[11px] px-2 py-1 rounded-lg border transition-colors ${
                selectedEntityIds.includes(entity.id)
                  ? "border-teal-500 bg-teal-50 dark:bg-teal-900/20 text-teal-700 dark:text-teal-300"
                  : "border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-400 hover:border-slate-300"
              }`}
              data-testid={`entity-select-${entity.id}`}
            >
              {entity.canonicalName}
            </button>
          ))}
        </div>
      </div>

      {/* Generate Button */}
      <button
        onClick={handleGenerate}
        disabled={!title.trim() || loading}
        className="w-full py-3 bg-teal-500 text-white rounded-lg text-sm font-bold hover:bg-teal-700 disabled:opacity-50 flex items-center justify-center gap-2"
        data-testid="generate-report-btn"
      >
        {loading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" /> Generating Brief...
          </>
        ) : (
          <>
            <FileText className="w-4 h-4" /> Generate Brief
          </>
        )}
      </button>

      {/* Error */}
      {error && (
        <div className="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-xs text-red-600" data-testid="report-error">
          {error}
        </div>
      )}

      {/* Preview */}
      {report && (
        <ReportPreview
          report={report}
          onDownload={onDownload ? (fmt) => onDownload(report, fmt) : undefined}
        />
      )}
    </div>
  );
}

export default ReportGenerator;
