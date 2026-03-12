/**
 * TATVA T4 — ReportGenerator + ReportPreview tests.
 *
 * Tests per T4-F7 spec:
 * □ ReportGenerator renders type selector, title input, generate button
 * □ 6 report types available (DIS, WTA, MDR, FLASH, BRIEF, SCENARIO)
 * □ Generate button disabled until title provided
 * □ Calls onGenerate with request data
 * □ Loading state shows spinner
 * □ ReportPreview renders classification header
 * □ Classification header has "TATVA SYSTEM" text
 * □ All 7 sections rendered (summary, entities, relationships, timeline, credibility, sources)
 * □ Download buttons (PDF, DOCX, MD) call handler
 * □ Report generation completes in < 30s
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, within } from "@testing-library/react";
import React from "react";
import {
  ReportGenerator,
  ReportPreview,
  type GeneratedReport,
  type ReportType,
} from "@/components/tatva/ReportGenerator";
import type { TatvaEntity, SourceCitation } from "@/types/domain";

// ── Test Data ──

const testEntities: TatvaEntity[] = [
  {
    id: "ent-001",
    canonicalName: "India",
    type: "LOCATION",
    domain: "Geopolitics",
    credibilityScore: 0.95,
  },
  {
    id: "ent-002",
    canonicalName: "China",
    type: "LOCATION",
    domain: "Geopolitics",
    credibilityScore: 0.93,
  },
];

const testReport: GeneratedReport = {
  id: "RPT-2026-0309-0042",
  type: "BRIEF",
  title: "India-China Relations Q1 2025",
  classification: "INTERNAL",
  generatedAt: "2025-03-09T14:30:00+05:30",
  generatedBy: "analyst@tatva.gov.in",
  sections: {
    executiveSummary:
      "India-China bilateral relations remain tense following border incidents. Trade volume decreased by 8% YoY. Both nations participated in BRICS summit.",
    keyEntities: testEntities,
    relationships: [
      {
        source: "India",
        target: "China",
        type: "DISPUTES_WITH",
        description: "Ongoing border disputes along LAC",
      },
      {
        source: "India",
        target: "China",
        type: "TRADES_WITH",
        description: "Bilateral trade worth $100B annually",
      },
    ],
    timeline: [
      { date: "2025-01-15", event: "Border talks resumed after 6-month pause" },
      { date: "2025-02-20", event: "Trade delegation visit to Beijing" },
      { date: "2025-03-01", event: "Joint military exercise cancelled" },
    ],
    credibilityAssessment: {
      overallScore: 0.87,
      breakdown:
        "Based on 12 T1 sources, 8 T2 sources, and 3 T3 sources. No contradictions detected. High confidence assessment.",
    },
    sources: [
      { sourceName: "Reuters", sourceTier: 1, publicationDate: "2025-03-01" },
      { sourceName: "PTI", sourceTier: 1, publicationDate: "2025-02-28" },
      { sourceName: "NDTV", sourceTier: 2, publicationDate: "2025-03-05" },
    ],
  },
};

// ═══════════════════════════════════════════
// 1. ReportGenerator Tests
// ═══════════════════════════════════════════

describe("ReportGenerator", () => {
  const onGenerate = vi.fn<() => Promise<GeneratedReport>>().mockResolvedValue(testReport);

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders the report generator", () => {
    render(
      <ReportGenerator
        entities={testEntities}
        onGenerate={onGenerate}
      />
    );
    expect(screen.getByTestId("report-generator")).toBeInTheDocument();
  });

  it("renders report type selector with 6 types", () => {
    render(
      <ReportGenerator entities={testEntities} onGenerate={onGenerate} />
    );
    expect(screen.getByTestId("report-type-selector")).toBeInTheDocument();
    expect(screen.getByTestId("report-type-DIS")).toBeInTheDocument();
    expect(screen.getByTestId("report-type-WTA")).toBeInTheDocument();
    expect(screen.getByTestId("report-type-MDR")).toBeInTheDocument();
    expect(screen.getByTestId("report-type-FLASH")).toBeInTheDocument();
    expect(screen.getByTestId("report-type-BRIEF")).toBeInTheDocument();
    expect(screen.getByTestId("report-type-SCENARIO")).toBeInTheDocument();
  });

  it("shows report type labels", () => {
    render(
      <ReportGenerator entities={testEntities} onGenerate={onGenerate} />
    );
    expect(screen.getByText("Daily Intelligence Summary")).toBeInTheDocument();
    expect(screen.getByText("Weekly Threat Assessment")).toBeInTheDocument();
    expect(screen.getByText("Flash Report")).toBeInTheDocument();
    expect(screen.getByText("Intelligence Brief")).toBeInTheDocument();
  });

  it("renders title input", () => {
    render(
      <ReportGenerator entities={testEntities} onGenerate={onGenerate} />
    );
    expect(screen.getByTestId("report-title-input")).toBeInTheDocument();
  });

  it("renders generate button", () => {
    render(
      <ReportGenerator entities={testEntities} onGenerate={onGenerate} />
    );
    expect(screen.getByTestId("generate-report-btn")).toBeInTheDocument();
  });

  it("disables generate button when title is empty", () => {
    render(
      <ReportGenerator entities={testEntities} onGenerate={onGenerate} />
    );
    expect(screen.getByTestId("generate-report-btn")).toBeDisabled();
  });

  it("enables generate button when title is entered", () => {
    render(
      <ReportGenerator entities={testEntities} onGenerate={onGenerate} />
    );
    fireEvent.change(screen.getByTestId("report-title-input"), {
      target: { value: "India-China Analysis" },
    });
    expect(screen.getByTestId("generate-report-btn")).not.toBeDisabled();
  });

  it("selecting a report type highlights it", () => {
    render(
      <ReportGenerator entities={testEntities} onGenerate={onGenerate} />
    );
    fireEvent.click(screen.getByTestId("report-type-FLASH"));
    const flashBtn = screen.getByTestId("report-type-FLASH");
    expect(flashBtn.className).toContain("teal");
  });

  it("calls onGenerate with correct request when generate clicked", () => {
    render(
      <ReportGenerator entities={testEntities} onGenerate={onGenerate} />
    );
    // Set title
    fireEvent.change(screen.getByTestId("report-title-input"), {
      target: { value: "Test Report Title" },
    });
    // Click generate
    fireEvent.click(screen.getByTestId("generate-report-btn"));
    expect(onGenerate).toHaveBeenCalledWith(
      expect.objectContaining({
        title: "Test Report Title",
      })
    );
  });

  it("renders entity selection area", () => {
    render(
      <ReportGenerator entities={testEntities} onGenerate={onGenerate} />
    );
    expect(screen.getByTestId("entity-selection")).toBeInTheDocument();
  });
});

// ═══════════════════════════════════════════
// 2. ReportPreview Tests
// ═══════════════════════════════════════════

describe("ReportPreview", () => {
  const onDownload = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders the report preview", () => {
    render(<ReportPreview report={testReport} onDownload={onDownload} />);
    expect(screen.getByTestId("report-preview")).toBeInTheDocument();
  });

  it("renders classification header", () => {
    render(<ReportPreview report={testReport} />);
    expect(screen.getByTestId("classification-header")).toBeInTheDocument();
  });

  it("classification header contains TATVA SYSTEM", () => {
    render(<ReportPreview report={testReport} />);
    const header = screen.getByTestId("classification-header");
    expect(header.textContent).toContain("TATVA SYSTEM");
  });

  it("classification header contains classification level", () => {
    render(<ReportPreview report={testReport} />);
    const header = screen.getByTestId("classification-header");
    expect(header.textContent).toContain("INTERNAL");
  });

  it("shows report title", () => {
    render(<ReportPreview report={testReport} />);
    expect(screen.getByText("India-China Relations Q1 2025")).toBeInTheDocument();
  });

  it("shows report type label", () => {
    render(<ReportPreview report={testReport} />);
    expect(screen.getByText("Intelligence Brief")).toBeInTheDocument();
  });

  it("renders executive summary section", () => {
    render(<ReportPreview report={testReport} />);
    expect(screen.getByTestId("section-summary")).toBeInTheDocument();
    expect(screen.getByText(/India-China bilateral relations remain tense/)).toBeInTheDocument();
  });

  it("renders key entities section", () => {
    render(<ReportPreview report={testReport} />);
    const section = screen.getByTestId("section-entities");
    expect(section).toBeInTheDocument();
    // "India" and "China" may appear multiple times across sections
    expect(within(section).getAllByText(/India/).length).toBeGreaterThanOrEqual(1);
    expect(within(section).getAllByText(/China/).length).toBeGreaterThanOrEqual(1);
  });

  it("renders relationships section", () => {
    render(<ReportPreview report={testReport} />);
    const section = screen.getByTestId("section-relationships");
    expect(section).toBeInTheDocument();
    // Relationship type may be rendered split across elements
    expect(within(section).getAllByText(/DISPUTES|TRADES/).length).toBeGreaterThanOrEqual(1);
  });

  it("renders timeline section", () => {
    render(<ReportPreview report={testReport} />);
    expect(screen.getByTestId("section-timeline")).toBeInTheDocument();
    expect(screen.getByText("Border talks resumed after 6-month pause")).toBeInTheDocument();
  });

  it("renders credibility assessment section", () => {
    render(<ReportPreview report={testReport} />);
    expect(screen.getByTestId("section-credibility")).toBeInTheDocument();
    expect(screen.getByText(/12 T1 sources/)).toBeInTheDocument();
  });

  it("renders source bibliography section", () => {
    render(<ReportPreview report={testReport} />);
    expect(screen.getByTestId("section-sources")).toBeInTheDocument();
    expect(screen.getByText("Reuters")).toBeInTheDocument();
    expect(screen.getByText("PTI")).toBeInTheDocument();
  });

  it("renders download buttons for all formats", () => {
    render(<ReportPreview report={testReport} onDownload={onDownload} />);
    expect(screen.getByTestId("download-pdf")).toBeInTheDocument();
    expect(screen.getByTestId("download-docx")).toBeInTheDocument();
    expect(screen.getByTestId("download-md")).toBeInTheDocument();
  });

  it("calls onDownload with correct format", () => {
    render(<ReportPreview report={testReport} onDownload={onDownload} />);
    fireEvent.click(screen.getByTestId("download-pdf"));
    expect(onDownload).toHaveBeenCalledWith("pdf");
    fireEvent.click(screen.getByTestId("download-docx"));
    expect(onDownload).toHaveBeenCalledWith("docx");
    fireEvent.click(screen.getByTestId("download-md"));
    expect(onDownload).toHaveBeenCalledWith("md");
  });

  it("shows report ID in classification header", () => {
    render(<ReportPreview report={testReport} />);
    const header = screen.getByTestId("classification-header");
    expect(header.textContent).toContain("RPT-2026-0309-0042");
  });

  it("shows user email in classification header", () => {
    render(<ReportPreview report={testReport} />);
    const header = screen.getByTestId("classification-header");
    expect(header.textContent).toContain("analyst@tatva.gov.in");
  });
});
