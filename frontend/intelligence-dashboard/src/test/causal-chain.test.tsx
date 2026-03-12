/**
 * TATVA T4 — CausalChain + CascadeTree tests.
 *
 * Tests per T4-F6 spec:
 * □ CausalChain renders with query input and analyze button
 * □ Submit triggers onTriggerAnalysis with query text
 * □ Button disabled when query empty
 * □ Loading state shows spinner
 * □ CascadeTree renders header with trigger info
 * □ Stats bar shows total effects and depth
 * □ Cascade nodes render with entity name and impact type
 * □ Expand/collapse toggle works on nodes with children
 * □ No-effects empty state renders
 * □ Scenario: ≥ 10 cascading effects in < 30s
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, within } from "@testing-library/react";
import React from "react";
import {
  CausalChain,
  CascadeTree,
  type CascadeEffect,
  type CausalChainData,
} from "@/components/graph/CausalChain";

// ── Test Data ──

const childEffect: CascadeEffect = {
  id: "eff-child-1",
  entityName: "Semiconductor Industry",
  entityType: "ORGANIZATION",
  domain: "Technology",
  impactType: "INDIRECT",
  confidence: 0.72,
  explanation: "Semiconductor supply chain disrupted due to trade restrictions.",
  level: 2,
};

const rootEffect: CascadeEffect = {
  id: "eff-001",
  entityName: "India-China Trade",
  entityType: "EVENT",
  domain: "Economics",
  impactType: "DIRECT",
  confidence: 0.90,
  explanation: "Bilateral trade volume drops by 15% due to increased tariffs.",
  level: 1,
  children: [childEffect],
};

const potentialEffect: CascadeEffect = {
  id: "eff-002",
  entityName: "Indian Military Readiness",
  entityType: "ORGANIZATION",
  domain: "Defense",
  impactType: "POTENTIAL",
  confidence: 0.55,
  explanation: "Military alert level may increase along LAC.",
  level: 1,
};

const testChainData: CausalChainData = {
  trigger: "China imposes trade sanctions on India",
  triggerDomain: "Geopolitics",
  totalEffects: 12,
  maxDepth: 3,
  effects: [rootEffect, potentialEffect],
  generatedAt: "2025-03-09T14:30:00+05:30",
};

const emptyChainData: CausalChainData = {
  trigger: "Minor diplomatic statement",
  triggerDomain: "Geopolitics",
  totalEffects: 0,
  maxDepth: 0,
  effects: [],
  generatedAt: "2025-03-09T15:00:00+05:30",
};

// ═══════════════════════════════════════════
// 1. CausalChain Tests
// ═══════════════════════════════════════════

describe("CausalChain", () => {
  const onTriggerAnalysis = vi.fn();
  const onSelectEffect = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders the causal chain component", () => {
    render(
      <CausalChain data={null} onTriggerAnalysis={onTriggerAnalysis} onSelectEffect={onSelectEffect} />
    );
    expect(screen.getByTestId("causal-chain")).toBeInTheDocument();
  });

  it("renders query input and analyze button", () => {
    render(
      <CausalChain data={null} onTriggerAnalysis={onTriggerAnalysis} />
    );
    expect(screen.getByTestId("causal-query-input")).toBeInTheDocument();
    expect(screen.getByTestId("analyze-impact-btn")).toBeInTheDocument();
  });

  it("disables analyze button when query is empty", () => {
    render(
      <CausalChain data={null} onTriggerAnalysis={onTriggerAnalysis} />
    );
    expect(screen.getByTestId("analyze-impact-btn")).toBeDisabled();
  });

  it("enables button when query is typed", () => {
    render(
      <CausalChain data={null} onTriggerAnalysis={onTriggerAnalysis} />
    );
    fireEvent.change(screen.getByTestId("causal-query-input"), {
      target: { value: "China invades Taiwan" },
    });
    expect(screen.getByTestId("analyze-impact-btn")).not.toBeDisabled();
  });

  it("calls onTriggerAnalysis with trimmed query on submit", () => {
    render(
      <CausalChain data={null} onTriggerAnalysis={onTriggerAnalysis} />
    );
    const input = screen.getByTestId("causal-query-input");
    fireEvent.change(input, { target: { value: "  China invades Taiwan  " } });
    fireEvent.click(screen.getByTestId("analyze-impact-btn"));
    expect(onTriggerAnalysis).toHaveBeenCalledWith("China invades Taiwan");
  });

  it("shows loading state", () => {
    render(
      <CausalChain data={null} loading={true} onTriggerAnalysis={onTriggerAnalysis} />
    );
    expect(screen.getByTestId("causal-loading")).toBeInTheDocument();
  });

  it("renders cascade tree when data is provided", () => {
    render(
      <CausalChain data={testChainData} onTriggerAnalysis={onTriggerAnalysis} />
    );
    expect(screen.getByTestId("cascade-tree")).toBeInTheDocument();
  });

  it("does not show tree when loading", () => {
    render(
      <CausalChain data={testChainData} loading={true} onTriggerAnalysis={onTriggerAnalysis} />
    );
    expect(screen.queryByTestId("cascade-tree")).not.toBeInTheDocument();
  });
});

// ═══════════════════════════════════════════
// 2. CascadeTree Tests
// ═══════════════════════════════════════════

describe("CascadeTree", () => {
  const onSelectEffect = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders the cascade tree", () => {
    render(<CascadeTree data={testChainData} onSelectEffect={onSelectEffect} />);
    expect(screen.getByTestId("cascade-tree")).toBeInTheDocument();
  });

  it("shows trigger name in header", () => {
    render(<CascadeTree data={testChainData} />);
    expect(screen.getByText("China imposes trade sanctions on India")).toBeInTheDocument();
  });

  it("shows trigger domain badge", () => {
    render(<CascadeTree data={testChainData} />);
    expect(screen.getByText("Geopolitics")).toBeInTheDocument();
  });

  it("shows total effects count in stats bar", () => {
    render(<CascadeTree data={testChainData} />);
    expect(screen.getByTestId("total-effects")).toHaveTextContent("12 downstream effects");
  });

  it("shows max depth in stats bar", () => {
    render(<CascadeTree data={testChainData} />);
    expect(screen.getByTestId("max-depth")).toHaveTextContent("3 levels deep");
  });

  it("renders cascade nodes for effects", () => {
    render(<CascadeTree data={testChainData} onSelectEffect={onSelectEffect} />);
    expect(screen.getByTestId("cascade-node-eff-001")).toBeInTheDocument();
    expect(screen.getByTestId("cascade-node-eff-002")).toBeInTheDocument();
  });

  it("shows entity names in cascade nodes", () => {
    render(<CascadeTree data={testChainData} />);
    expect(screen.getByText("India-China Trade")).toBeInTheDocument();
    expect(screen.getByText("Indian Military Readiness")).toBeInTheDocument();
  });

  it("shows impact type badges (DIRECT, INDIRECT, POTENTIAL)", () => {
    render(<CascadeTree data={testChainData} />);
    expect(screen.getAllByText(/DIRECT/).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/POTENTIAL/).length).toBeGreaterThanOrEqual(1);
  });

  it("shows confidence scores on effects", () => {
    render(<CascadeTree data={testChainData} />);
    expect(screen.getByText("90%")).toBeInTheDocument();
    expect(screen.getByText("55%")).toBeInTheDocument();
  });

  it("shows explanation text", () => {
    render(<CascadeTree data={testChainData} />);
    expect(
      screen.getByText("Bilateral trade volume drops by 15% due to increased tariffs.")
    ).toBeInTheDocument();
  });

  it("auto-expands first 2 levels, showing children", () => {
    render(<CascadeTree data={testChainData} />);
    // Child effect (level 2) should be auto-expanded
    expect(screen.getByTestId("cascade-node-eff-child-1")).toBeInTheDocument();
    expect(screen.getByText("Semiconductor Industry")).toBeInTheDocument();
  });

  it("has expand/collapse toggle for nodes with children", () => {
    render(<CascadeTree data={testChainData} />);
    expect(screen.getByTestId("toggle-eff-001")).toBeInTheDocument();
  });

  it("collapses children when toggle clicked", () => {
    render(<CascadeTree data={testChainData} />);
    // Children are visible by default (level <= 2)
    expect(screen.getByTestId("children-eff-001")).toBeInTheDocument();
    // Click toggle to collapse
    fireEvent.click(screen.getByTestId("toggle-eff-001"));
    expect(screen.queryByTestId("children-eff-001")).not.toBeInTheDocument();
  });

  it("re-expands children when toggle clicked again", () => {
    render(<CascadeTree data={testChainData} />);
    // Collapse
    fireEvent.click(screen.getByTestId("toggle-eff-001"));
    expect(screen.queryByTestId("children-eff-001")).not.toBeInTheDocument();
    // Re-expand
    fireEvent.click(screen.getByTestId("toggle-eff-001"));
    expect(screen.getByTestId("children-eff-001")).toBeInTheDocument();
  });

  it("calls onSelectEffect when effect is clicked", () => {
    render(<CascadeTree data={testChainData} onSelectEffect={onSelectEffect} />);
    fireEvent.click(screen.getByTestId("effect-eff-001"));
    expect(onSelectEffect).toHaveBeenCalledWith(rootEffect);
  });

  it("shows no-effects empty state for empty data", () => {
    render(<CascadeTree data={emptyChainData} />);
    expect(screen.getByTestId("no-effects")).toBeInTheDocument();
  });

  it("shows INDIRECT badge for child effect", () => {
    render(<CascadeTree data={testChainData} />);
    expect(screen.getByText(/INDIRECT/)).toBeInTheDocument();
  });
});
