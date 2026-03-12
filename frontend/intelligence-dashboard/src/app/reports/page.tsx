"use client";

import { useState, useCallback } from "react";
import { FileText } from "lucide-react";
import {
  ReportGenerator,
  ReportPreview,
  type GeneratedReport,
  type ReportRequest,
} from "@/components/tatva/ReportGenerator";
import type { TatvaEntity } from "@/types/domain";

// Demo entities for the report generator
const DEMO_ENTITIES: TatvaEntity[] = [
  { id: "ent-001", canonicalName: "India", type: "LOCATION", domain: "Geopolitics", credibilityScore: 0.95 },
  { id: "ent-002", canonicalName: "China", type: "LOCATION", domain: "Geopolitics", credibilityScore: 0.93 },
  { id: "ent-003", canonicalName: "Narendra Modi", type: "PERSON", domain: "Geopolitics", credibilityScore: 0.92 },
  { id: "ent-004", canonicalName: "DRDO", type: "ORGANIZATION", domain: "Defense", credibilityScore: 0.90 },
  { id: "ent-005", canonicalName: "BrahMos", type: "TECHNOLOGY", domain: "Defense", credibilityScore: 0.88 },
  { id: "ent-006", canonicalName: "QUAD", type: "ORGANIZATION", domain: "Geopolitics", credibilityScore: 0.87 },
];

export default function ReportsPage() {
  const [generatedReport, setGeneratedReport] = useState<GeneratedReport | null>(null);

  const handleGenerate = useCallback(async (request: ReportRequest): Promise<GeneratedReport> => {
    // Simulate LLM-powered report generation
    await new Promise((resolve) => setTimeout(resolve, 2000));
    const report: GeneratedReport = {
      id: `RPT-${Date.now()}`,
      type: request.type,
      title: request.title,
      classification: "INTERNAL",
      generatedAt: new Date().toISOString(),
      generatedBy: "analyst@tatva.gov.in",
      sections: {
        executiveSummary: `This ${request.type} report covers ${request.title}. Key developments include ongoing strategic shifts in the Indo-Pacific region, with implications for defense and trade policy. Analysis is based on 15 corroborated sources across T1 and T2 reliability tiers.`,
        keyEntities: DEMO_ENTITIES.slice(0, 4),
        relationships: [
          { source: "India", target: "China", type: "DISPUTES_WITH", description: "Ongoing border disputes along LAC" },
          { source: "DRDO", target: "BrahMos", type: "DEVELOPS", description: "Joint missile development program" },
        ],
        timeline: [
          { date: "2025-01-15", event: "Strategic dialogue resumed" },
          { date: "2025-02-20", event: "Defense procurement review completed" },
          { date: "2025-03-01", event: "Quarterly assessment published" },
        ],
        credibilityAssessment: {
          overallScore: 0.87,
          breakdown: "Based on 10 T1 sources, 5 T2 sources. No contradictions detected. High confidence assessment.",
        },
        sources: [
          { sourceName: "Reuters", sourceTier: 1, publicationDate: "2025-03-01" },
          { sourceName: "PTI", sourceTier: 1, publicationDate: "2025-02-28" },
        ],
      },
    };
    setGeneratedReport(report);
    return report;
  }, []);

  const handleDownload = useCallback((report: GeneratedReport, format: "pdf" | "docx" | "md") => {
    // In production, call backend API for PDF/DOCX generation with watermarking
    const content = JSON.stringify(report, null, 2);
    const blob = new Blob([content], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${report.id}.${format}`;
    a.click();
    URL.revokeObjectURL(url);
  }, []);

  return (
    <div className="p-4 space-y-4 max-w-[1600px] mx-auto min-h-screen">
      <div className="flex items-center gap-2 mb-2">
        <FileText className="w-4 h-4 text-teal-500" />
        <h2 className="text-sm font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider">Intelligence Reports</h2>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <ReportGenerator
          entities={DEMO_ENTITIES}
          onGenerate={handleGenerate}
          onDownload={handleDownload}
        />

        {generatedReport && (
          <ReportPreview
            report={generatedReport}
            onDownload={(format) => handleDownload(generatedReport, format)}
          />
        )}
      </div>
    </div>
  );
}
