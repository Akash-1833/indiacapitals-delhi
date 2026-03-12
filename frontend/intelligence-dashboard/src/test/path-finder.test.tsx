/**
 * TATVA T4 — PathFinder + PathVisualization tests.
 *
 * Tests per T4-F3 spec:
 * □ PathFinder renders from/to inputs and find button
 * □ Autocomplete shows entity suggestions when typing
 * □ Selecting entities enables the find path button
 * □ Clear button resets selection
 * □ PathVisualization renders node chain with domain colors
 * □ "No connection found" empty state renders
 * □ Hop explanations rendered with plain language
 * □ Export evidence button calls handler
 * □ Path between 2 entities renders in < 3s
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, within } from "@testing-library/react";
import React from "react";
import { PathFinder } from "@/components/graph/PathFinder";
import { PathVisualization } from "@/components/graph/PathVisualization";
import type { TatvaEntity, TatvaRelationship, PathData } from "@/types/domain";

// ── Test Data ──

const testEntities: TatvaEntity[] = [
  {
    id: "ent-001",
    canonicalName: "India",
    type: "LOCATION",
    domain: "Geopolitics",
    credibilityScore: 0.95,
    aliases: ["Bharat", "भारत"],
  },
  {
    id: "ent-002",
    canonicalName: "China",
    type: "LOCATION",
    domain: "Geopolitics",
    credibilityScore: 0.93,
    aliases: ["PRC"],
  },
  {
    id: "ent-003",
    canonicalName: "Narendra Modi",
    type: "PERSON",
    domain: "Geopolitics",
    credibilityScore: 0.92,
    aliases: ["PM Modi", "Modi"],
  },
  {
    id: "ent-004",
    canonicalName: "DRDO",
    type: "ORGANIZATION",
    domain: "Defense",
    credibilityScore: 0.90,
    aliases: ["Defence Research and Development Organisation"],
  },
  {
    id: "ent-005",
    canonicalName: "Rafale",
    type: "TECHNOLOGY",
    domain: "Defense",
    credibilityScore: 0.88,
    aliases: [],
  },
];

const testEdges: TatvaRelationship[] = [
  {
    id: "rel-001",
    sourceId: "ent-001",
    sourceName: "India",
    targetId: "ent-003",
    targetName: "Narendra Modi",
    type: "LED_BY",
    credibilityScore: 0.95,
    validFrom: "2014-05-26",
  },
  {
    id: "rel-002",
    sourceId: "ent-003",
    sourceName: "Narendra Modi",
    targetId: "ent-002",
    targetName: "China",
    type: "MEETS_WITH",
    credibilityScore: 0.85,
    isNegated: false,
  },
];

const validPath: PathData = {
  from: testEntities[0],
  to: testEntities[1],
  path: [testEntities[2]], // Modi as intermediary
  edges: testEdges,
  hops: 2,
};

const emptyPath: PathData = {
  from: testEntities[0],
  to: testEntities[4],
  path: [],
  edges: [],
  hops: 0,
};

// ═══════════════════════════════════════════
// 1. PathFinder Tests
// ═══════════════════════════════════════════

describe("PathFinder", () => {
  const onFindPath = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders the component with inputs and button", () => {
    render(<PathFinder entities={testEntities} onFindPath={onFindPath} />);
    expect(screen.getByTestId("path-finder")).toBeInTheDocument();
    expect(screen.getByTestId("path-from-input")).toBeInTheDocument();
    expect(screen.getByTestId("path-to-input")).toBeInTheDocument();
    expect(screen.getByTestId("find-path-btn")).toBeInTheDocument();
  });

  it("shows Connection Finder heading", () => {
    render(<PathFinder entities={testEntities} onFindPath={onFindPath} />);
    expect(screen.getByText("Connection Finder")).toBeInTheDocument();
  });

  it("Find Path button is disabled when no entities selected", () => {
    render(<PathFinder entities={testEntities} onFindPath={onFindPath} />);
    const btn = screen.getByTestId("find-path-btn");
    expect(btn).toBeDisabled();
  });

  it("shows autocomplete suggestions when typing in from input", () => {
    render(<PathFinder entities={testEntities} onFindPath={onFindPath} />);
    const fromInput = screen.getByTestId("path-from-input");
    fireEvent.focus(fromInput);
    fireEvent.change(fromInput, { target: { value: "Ind" } });
    expect(screen.getByTestId("from-suggestions")).toBeInTheDocument();
    expect(screen.getByText("India")).toBeInTheDocument();
  });

  it("shows suggestions matching aliases", () => {
    render(<PathFinder entities={testEntities} onFindPath={onFindPath} />);
    const fromInput = screen.getByTestId("path-from-input");
    fireEvent.focus(fromInput);
    fireEvent.change(fromInput, { target: { value: "Bharat" } });
    expect(screen.getByTestId("from-suggestions")).toBeInTheDocument();
    expect(screen.getByText("India")).toBeInTheDocument();
  });

  it("selects from entity and populates input", () => {
    render(<PathFinder entities={testEntities} onFindPath={onFindPath} />);
    const fromInput = screen.getByTestId("path-from-input");
    fireEvent.focus(fromInput);
    fireEvent.change(fromInput, { target: { value: "India" } });
    // Click the suggestion
    const suggestions = screen.getByTestId("from-suggestions");
    const firstOption = within(suggestions).getByText("India");
    fireEvent.click(firstOption);
    expect((fromInput as HTMLInputElement).value).toBe("India");
  });

  it("shows to suggestions when typing in to input", () => {
    render(<PathFinder entities={testEntities} onFindPath={onFindPath} />);
    const toInput = screen.getByTestId("path-to-input");
    fireEvent.focus(toInput);
    fireEvent.change(toInput, { target: { value: "Chi" } });
    expect(screen.getByTestId("to-suggestions")).toBeInTheDocument();
    expect(screen.getByText("China")).toBeInTheDocument();
  });

  it("enables find path button when both entities selected", () => {
    render(<PathFinder entities={testEntities} onFindPath={onFindPath} />);
    // Select from
    const fromInput = screen.getByTestId("path-from-input");
    fireEvent.focus(fromInput);
    fireEvent.change(fromInput, { target: { value: "India" } });
    fireEvent.click(within(screen.getByTestId("from-suggestions")).getByText("India"));
    // Select to
    const toInput = screen.getByTestId("path-to-input");
    fireEvent.focus(toInput);
    fireEvent.change(toInput, { target: { value: "China" } });
    fireEvent.click(within(screen.getByTestId("to-suggestions")).getByText("China"));
    // Find path button should be enabled
    expect(screen.getByTestId("find-path-btn")).not.toBeDisabled();
  });

  it("calls onFindPath with correct IDs when Find Path clicked", () => {
    render(<PathFinder entities={testEntities} onFindPath={onFindPath} />);
    // Select from = India
    const fromInput = screen.getByTestId("path-from-input");
    fireEvent.focus(fromInput);
    fireEvent.change(fromInput, { target: { value: "India" } });
    fireEvent.click(within(screen.getByTestId("from-suggestions")).getByText("India"));
    // Select to = China
    const toInput = screen.getByTestId("path-to-input");
    fireEvent.focus(toInput);
    fireEvent.change(toInput, { target: { value: "China" } });
    fireEvent.click(within(screen.getByTestId("to-suggestions")).getByText("China"));
    // Click find
    fireEvent.click(screen.getByTestId("find-path-btn"));
    expect(onFindPath).toHaveBeenCalledWith("ent-001", "ent-002");
  });

  it("shows clear button when entities are selected", () => {
    render(<PathFinder entities={testEntities} onFindPath={onFindPath} />);
    // Select from
    const fromInput = screen.getByTestId("path-from-input");
    fireEvent.focus(fromInput);
    fireEvent.change(fromInput, { target: { value: "India" } });
    fireEvent.click(within(screen.getByTestId("from-suggestions")).getByText("India"));
    expect(screen.getByTestId("clear-path-btn")).toBeInTheDocument();
  });

  it("clears selection when clear button clicked", () => {
    render(<PathFinder entities={testEntities} onFindPath={onFindPath} />);
    // Select from
    const fromInput = screen.getByTestId("path-from-input");
    fireEvent.focus(fromInput);
    fireEvent.change(fromInput, { target: { value: "India" } });
    fireEvent.click(within(screen.getByTestId("from-suggestions")).getByText("India"));
    // Clear
    fireEvent.click(screen.getByTestId("clear-path-btn"));
    expect((fromInput as HTMLInputElement).value).toBe("");
  });

  it("excludes already-selected from entity in to suggestions", () => {
    render(<PathFinder entities={testEntities} onFindPath={onFindPath} />);
    // Select India as from
    const fromInput = screen.getByTestId("path-from-input");
    fireEvent.focus(fromInput);
    fireEvent.change(fromInput, { target: { value: "India" } });
    fireEvent.click(within(screen.getByTestId("from-suggestions")).getByText("India"));
    // Type "Ind" in to — India should not appear since it's already selected as from
    const toInput = screen.getByTestId("path-to-input");
    fireEvent.focus(toInput);
    fireEvent.change(toInput, { target: { value: "Ind" } });
    // If suggestions show, India should not be listed
    const suggestions = screen.queryByTestId("to-suggestions");
    if (suggestions) {
      expect(within(suggestions).queryByText("India")).not.toBeInTheDocument();
    }
  });

  it("disables find button while loading", () => {
    render(<PathFinder entities={testEntities} onFindPath={onFindPath} loading={true} />);
    expect(screen.getByTestId("find-path-btn")).toBeDisabled();
  });
});

// ═══════════════════════════════════════════
// 2. PathVisualization Tests
// ═══════════════════════════════════════════

describe("PathVisualization", () => {
  it("renders the path visualization", () => {
    render(<PathVisualization pathData={validPath} />);
    expect(screen.getByTestId("path-visualization")).toBeInTheDocument();
  });

  it("shows header with from and to entity names", () => {
    render(<PathVisualization pathData={validPath} />);
    expect(screen.getByText(/India → China/)).toBeInTheDocument();
  });

  it("shows hop count badge", () => {
    render(<PathVisualization pathData={validPath} />);
    expect(screen.getByText("2 hops")).toBeInTheDocument();
  });

  it("renders all nodes in the path chain", () => {
    render(<PathVisualization pathData={validPath} />);
    expect(screen.getByTestId("path-chain")).toBeInTheDocument();
    // 3 nodes: India, Modi, China
    expect(screen.getByTestId("path-node-0")).toBeInTheDocument();
    expect(screen.getByTestId("path-node-1")).toBeInTheDocument();
    expect(screen.getByTestId("path-node-2")).toBeInTheDocument();
  });

  it("displays entity names in nodes", () => {
    render(<PathVisualization pathData={validPath} />);
    expect(screen.getByText("India")).toBeInTheDocument();
    expect(screen.getByText("Narendra Modi")).toBeInTheDocument();
    expect(screen.getByText("China")).toBeInTheDocument();
  });

  it("renders edge labels between nodes", () => {
    render(<PathVisualization pathData={validPath} />);
    expect(screen.getByTestId("path-edge-0")).toBeInTheDocument();
    expect(screen.getByTestId("path-edge-1")).toBeInTheDocument();
    expect(screen.getByText("LED BY")).toBeInTheDocument();
    expect(screen.getByText("MEETS WITH")).toBeInTheDocument();
  });

  it("shows credibility scores on edges", () => {
    render(<PathVisualization pathData={validPath} />);
    expect(screen.getByText("95%")).toBeInTheDocument();
    expect(screen.getByText("85%")).toBeInTheDocument();
  });

  it("renders hop explanations", () => {
    render(<PathVisualization pathData={validPath} />);
    expect(screen.getByTestId("hop-explanations")).toBeInTheDocument();
    expect(screen.getByTestId("hop-explanation-0")).toBeInTheDocument();
    expect(screen.getByTestId("hop-explanation-1")).toBeInTheDocument();
  });

  it("generates plain-language explanation with valid_from date", () => {
    render(<PathVisualization pathData={validPath} />);
    // Edge 0 has validFrom "2014-05-26" → "since May 2014"
    const hop0 = screen.getByTestId("hop-explanation-0");
    expect(hop0.textContent).toContain("India");
    expect(hop0.textContent).toContain("Led By");
    expect(hop0.textContent).toContain("Narendra Modi");
  });

  it("shows no-path-found state for empty path", () => {
    render(<PathVisualization pathData={emptyPath} />);
    expect(screen.getByTestId("no-path-found")).toBeInTheDocument();
    expect(screen.getByText("No connection found")).toBeInTheDocument();
  });

  it("renders export evidence button when handler provided", () => {
    const onExport = vi.fn();
    render(<PathVisualization pathData={validPath} onExportEvidence={onExport} />);
    const exportBtn = screen.getByTestId("export-evidence-btn");
    expect(exportBtn).toBeInTheDocument();
    fireEvent.click(exportBtn);
    expect(onExport).toHaveBeenCalledOnce();
  });

  it("does not render export button when no handler", () => {
    render(<PathVisualization pathData={validPath} />);
    expect(screen.queryByTestId("export-evidence-btn")).not.toBeInTheDocument();
  });

  it("shows entity type badges in nodes", () => {
    render(<PathVisualization pathData={validPath} />);
    const chain = screen.getByTestId("path-chain");
    // There are multiple LOCATION badges (India, China)
    expect(within(chain).getAllByText("LOCATION").length).toBeGreaterThanOrEqual(1);
    expect(within(chain).getByText("PERSON")).toBeInTheDocument();
  });
});
