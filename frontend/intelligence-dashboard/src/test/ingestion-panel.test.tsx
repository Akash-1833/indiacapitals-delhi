/**
 * TATVA T4 — IngestionPanel + PipelineStatusBar tests.
 *
 * Tests per T4-F2 spec:
 * □ IngestionPanel renders with source list
 * □ Add source form shows name/URL/tier inputs
 * □ Submit add source calls handler with correct data
 * □ Remove source button calls handler
 * □ Trigger ingestion button calls handler
 * □ Pipeline status bar renders stages
 * □ Active pipeline runs shown with current stage
 * □ Empty sources shows placeholder
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import React from "react";
import {
  IngestionPanel,
  PipelineStatusBar,
  type RssSource,
  type PipelineRun,
  type PipelineStage,
} from "@/components/dashboard/IngestionPanel";

// ── Test Data ──

const testSources: RssSource[] = [
  {
    id: "src-001",
    name: "Reuters RSS",
    url: "https://feeds.reuters.com/reuters/INtopNews",
    tier: 1,
    status: "active",
    articleCount: 342,
  },
  {
    id: "src-002",
    name: "PTI Feed",
    url: "https://feeds.pti.in/topstories",
    tier: 1,
    status: "active",
    articleCount: 218,
  },
  {
    id: "src-003",
    name: "NDTV Defense",
    url: "https://feeds.ndtv.com/defense",
    tier: 2,
    status: "inactive",
    articleCount: 95,
  },
];

const testPipelineRuns: PipelineRun[] = [
  {
    id: "run-001",
    sourceId: "src-001",
    sourceName: "Reuters RSS",
    stage: "NLP_PROCESSING" as PipelineStage,
    articlesProcessed: 15,
    entitiesExtracted: 42,
    startedAt: "2025-03-09T14:00:00Z",
  },
  {
    id: "run-002",
    sourceId: "src-002",
    sourceName: "PTI Feed",
    stage: "COMPLETE" as PipelineStage,
    articlesProcessed: 8,
    entitiesExtracted: 24,
    startedAt: "2025-03-09T13:30:00Z",
    completedAt: "2025-03-09T13:35:00Z",
  },
];

// ═══════════════════════════════════════════
// 1. IngestionPanel Tests
// ═══════════════════════════════════════════

describe("IngestionPanel", () => {
  const onAddSource = vi.fn();
  const onRemoveSource = vi.fn();
  const onTriggerIngestion = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders the ingestion panel", () => {
    render(
      <IngestionPanel
        sources={testSources}
        pipelineRuns={testPipelineRuns}
        onAddSource={onAddSource}
        onRemoveSource={onRemoveSource}
        onTriggerIngestion={onTriggerIngestion}
      />
    );
    expect(screen.getByTestId("ingestion-panel")).toBeInTheDocument();
  });

  it("renders sources list", () => {
    render(
      <IngestionPanel
        sources={testSources}
        pipelineRuns={testPipelineRuns}
        onAddSource={onAddSource}
        onRemoveSource={onRemoveSource}
        onTriggerIngestion={onTriggerIngestion}
      />
    );
    expect(screen.getByTestId("sources-list")).toBeInTheDocument();
    expect(screen.getByTestId("source-src-001")).toBeInTheDocument();
    expect(screen.getByTestId("source-src-002")).toBeInTheDocument();
    expect(screen.getByTestId("source-src-003")).toBeInTheDocument();
  });

  it("shows source names", () => {
    render(
      <IngestionPanel
        sources={testSources}
        pipelineRuns={testPipelineRuns}
        onAddSource={onAddSource}
        onRemoveSource={onRemoveSource}
        onTriggerIngestion={onTriggerIngestion}
      />
    );
    // Reuters RSS may appear in both source list and pipeline runs
    expect(screen.getAllByText("Reuters RSS").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("PTI Feed").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("NDTV Defense").length).toBeGreaterThanOrEqual(1);
  });

  it("shows add source button", () => {
    render(
      <IngestionPanel
        sources={testSources}
        pipelineRuns={testPipelineRuns}
        onAddSource={onAddSource}
        onRemoveSource={onRemoveSource}
        onTriggerIngestion={onTriggerIngestion}
      />
    );
    expect(screen.getByTestId("add-source-btn")).toBeInTheDocument();
  });

  it("shows add source form when button clicked", () => {
    render(
      <IngestionPanel
        sources={testSources}
        pipelineRuns={testPipelineRuns}
        onAddSource={onAddSource}
        onRemoveSource={onRemoveSource}
        onTriggerIngestion={onTriggerIngestion}
      />
    );
    fireEvent.click(screen.getByTestId("add-source-btn"));
    expect(screen.getByTestId("add-source-form")).toBeInTheDocument();
    expect(screen.getByTestId("source-name-input")).toBeInTheDocument();
    expect(screen.getByTestId("source-url-input")).toBeInTheDocument();
    expect(screen.getByTestId("source-tier-select")).toBeInTheDocument();
  });

  it("submits add source form with correct data", () => {
    render(
      <IngestionPanel
        sources={testSources}
        pipelineRuns={testPipelineRuns}
        onAddSource={onAddSource}
        onRemoveSource={onRemoveSource}
        onTriggerIngestion={onTriggerIngestion}
      />
    );
    // Open form
    fireEvent.click(screen.getByTestId("add-source-btn"));
    // Fill form
    fireEvent.change(screen.getByTestId("source-name-input"), {
      target: { value: "New Feed" },
    });
    fireEvent.change(screen.getByTestId("source-url-input"), {
      target: { value: "https://example.com/rss" },
    });
    // Submit
    fireEvent.click(screen.getByTestId("submit-source-btn"));
    expect(onAddSource).toHaveBeenCalledWith("New Feed", "https://example.com/rss", expect.any(Number));
  });

  it("has trigger ingestion button for each source", () => {
    render(
      <IngestionPanel
        sources={testSources}
        pipelineRuns={testPipelineRuns}
        onAddSource={onAddSource}
        onRemoveSource={onRemoveSource}
        onTriggerIngestion={onTriggerIngestion}
      />
    );
    expect(screen.getByTestId("trigger-src-001")).toBeInTheDocument();
  });

  it("calls onTriggerIngestion when trigger button clicked", () => {
    render(
      <IngestionPanel
        sources={testSources}
        pipelineRuns={testPipelineRuns}
        onAddSource={onAddSource}
        onRemoveSource={onRemoveSource}
        onTriggerIngestion={onTriggerIngestion}
      />
    );
    fireEvent.click(screen.getByTestId("trigger-src-001"));
    expect(onTriggerIngestion).toHaveBeenCalledWith("src-001");
  });

  it("has remove button for each source", () => {
    render(
      <IngestionPanel
        sources={testSources}
        pipelineRuns={testPipelineRuns}
        onAddSource={onAddSource}
        onRemoveSource={onRemoveSource}
        onTriggerIngestion={onTriggerIngestion}
      />
    );
    expect(screen.getByTestId("remove-src-001")).toBeInTheDocument();
  });

  it("calls onRemoveSource when remove button clicked", () => {
    render(
      <IngestionPanel
        sources={testSources}
        pipelineRuns={testPipelineRuns}
        onAddSource={onAddSource}
        onRemoveSource={onRemoveSource}
        onTriggerIngestion={onTriggerIngestion}
      />
    );
    fireEvent.click(screen.getByTestId("remove-src-001"));
    expect(onRemoveSource).toHaveBeenCalledWith("src-001");
  });

  it("shows no-sources placeholder when empty", () => {
    render(
      <IngestionPanel
        sources={[]}
        pipelineRuns={[]}
        onAddSource={onAddSource}
        onRemoveSource={onRemoveSource}
        onTriggerIngestion={onTriggerIngestion}
      />
    );
    expect(screen.getByTestId("no-sources")).toBeInTheDocument();
  });

  it("renders pipeline runs", () => {
    render(
      <IngestionPanel
        sources={testSources}
        pipelineRuns={testPipelineRuns}
        onAddSource={onAddSource}
        onRemoveSource={onRemoveSource}
        onTriggerIngestion={onTriggerIngestion}
      />
    );
    expect(screen.getByTestId("pipeline-run-run-001")).toBeInTheDocument();
  });
});

// ═══════════════════════════════════════════
// 2. PipelineStatusBar Tests
// ═══════════════════════════════════════════

describe("PipelineStatusBar", () => {
  const baseRun: PipelineRun = {
    id: "run-test",
    sourceId: "src-001",
    sourceName: "Test Source",
    stage: "NLP_PROCESSING",
    articlesProcessed: 10,
    entitiesExtracted: 25,
    startedAt: "2025-03-09T14:00:00Z",
  };

  it("renders pipeline run", () => {
    render(<PipelineStatusBar run={baseRun} />);
    expect(screen.getByTestId("pipeline-run-run-test")).toBeInTheDocument();
  });

  it("shows source name", () => {
    render(<PipelineStatusBar run={baseRun} />);
    expect(screen.getByText("Test Source")).toBeInTheDocument();
  });

  it("shows article count", () => {
    render(<PipelineStatusBar run={baseRun} />);
    expect(screen.getByText(/10 articles/)).toBeInTheDocument();
  });

  it("shows entity count", () => {
    render(<PipelineStatusBar run={baseRun} />);
    expect(screen.getByText(/25 entities/)).toBeInTheDocument();
  });

  it("renders for COMPLETE stage", () => {
    render(<PipelineStatusBar run={{ ...baseRun, stage: "COMPLETE" }} />);
    expect(screen.getByTestId("pipeline-run-run-test")).toBeInTheDocument();
  });

  it("renders for FAILED stage", () => {
    render(<PipelineStatusBar run={{ ...baseRun, stage: "FAILED", error: "Connection timeout" }} />);
    expect(screen.getByTestId("pipeline-run-run-test")).toBeInTheDocument();
  });
});
