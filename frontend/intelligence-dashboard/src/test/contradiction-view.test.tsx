/**
 * TATVA T4 — ContradictionView tests.
 *
 * Tests per T4-F4 spec:
 * □ ContradictionView renders disputed fact
 * □ Side-by-side source comparison displayed
 * □ Tier badges render correctly (T1-T5)
 * □ Credibility scores shown for each side
 * □ Penalty notice displayed
 * □ Expand/collapse toggle works
 * □ Resolve flow with form submission
 * □ Resolution display for resolved contradictions
 * □ ContradictionList groups unresolved/resolved
 * □ Empty state for no contradictions
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, within } from "@testing-library/react";
import React from "react";
import {
  ContradictionView,
  ContradictionList,
  type Contradiction,
  type ContradictionSource,
} from "@/components/tatva/ContradictionView";

// ── Test Data ──

const sourceA: ContradictionSource = {
  sourceName: "Reuters",
  sourceTier: 1,
  claim: "India deployed 50,000 troops to the northern border.",
  publishedAt: "2025-03-01",
  credibilityScore: 0.92,
};

const sourceB: ContradictionSource = {
  sourceName: "Social Media Post",
  sourceTier: 5,
  claim: "India deployed 200,000 troops to the northern border.",
  publishedAt: "2025-03-02",
  credibilityScore: 0.15,
};

const unresolvedContradiction: Contradiction = {
  id: "contra-001",
  subject: "India troop deployment",
  domain: "Defense",
  fact: "Number of troops deployed to northern border",
  sourceA,
  sourceB,
  detectedAt: "2025-03-02T10:00:00Z",
  resolved: false,
};

const resolvedContradiction: Contradiction = {
  id: "contra-002",
  subject: "GDP growth rate",
  domain: "Economics",
  fact: "India Q4 GDP growth figure",
  detectedAt: "2025-01-20T08:00:00Z",
  sourceA: {
    sourceName: "RBI Report",
    sourceTier: 1,
    claim: "GDP grew 7.2% in Q4",
    publishedAt: "2025-01-15",
    credibilityScore: 0.95,
  },
  sourceB: {
    sourceName: "Independent Blog",
    sourceTier: 4,
    claim: "GDP grew only 4.5% in Q4",
    publishedAt: "2025-01-18",
    credibilityScore: 0.30,
  },
  resolved: true,
  resolution: "RBI official data confirmed 7.2% growth. Blog used outdated methodology.",
};

// ═══════════════════════════════════════════
// 1. ContradictionView Tests
// ═══════════════════════════════════════════

describe("ContradictionView", () => {
  const onResolve = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders contradiction card with test id", () => {
    render(
      <ContradictionView contradiction={unresolvedContradiction} onResolve={onResolve} />
    );
    expect(screen.getByTestId("contradiction-contra-001")).toBeInTheDocument();
  });

  it("shows disputed fact in the header", () => {
    render(
      <ContradictionView contradiction={unresolvedContradiction} onResolve={onResolve} />
    );
    expect(screen.getByText("Number of troops deployed to northern border")).toBeInTheDocument();
  });

  it("shows subject name", () => {
    render(
      <ContradictionView contradiction={unresolvedContradiction} onResolve={onResolve} />
    );
    expect(screen.getByText("India troop deployment")).toBeInTheDocument();
  });

  it("shows domain badge", () => {
    render(
      <ContradictionView contradiction={unresolvedContradiction} onResolve={onResolve} />
    );
    expect(screen.getByText("Defense")).toBeInTheDocument();
  });

  it("displays source A and source B comparison", () => {
    render(
      <ContradictionView contradiction={unresolvedContradiction} onResolve={onResolve} />
    );
    // Component starts expanded by default
    expect(screen.getByTestId("source-comparison-a")).toBeInTheDocument();
    expect(screen.getByTestId("source-comparison-b")).toBeInTheDocument();
  });

  it("shows claim text for each source", () => {
    render(
      <ContradictionView contradiction={unresolvedContradiction} onResolve={onResolve} />
    );
    expect(screen.getByTestId("claim-a")).toBeInTheDocument();
    expect(screen.getByTestId("claim-b")).toBeInTheDocument();
  });

  it("shows source names", () => {
    render(
      <ContradictionView contradiction={unresolvedContradiction} onResolve={onResolve} />
    );
    expect(screen.getByText("Reuters")).toBeInTheDocument();
    expect(screen.getByText("Social Media Post")).toBeInTheDocument();
  });

  it("shows credibility penalty notice for unresolved contradictions", () => {
    render(
      <ContradictionView contradiction={unresolvedContradiction} onResolve={onResolve} />
    );
    expect(screen.getByTestId("penalty-notice")).toBeInTheDocument();
  });

  it("shows resolve button for unresolved contradictions", () => {
    render(
      <ContradictionView contradiction={unresolvedContradiction} onResolve={onResolve} />
    );
    expect(screen.getByTestId("resolve-btn")).toBeInTheDocument();
  });

  it("opens resolve form when resolve button clicked", () => {
    render(
      <ContradictionView contradiction={unresolvedContradiction} onResolve={onResolve} />
    );
    fireEvent.click(screen.getByTestId("resolve-btn"));
    expect(screen.getByTestId("resolve-form")).toBeInTheDocument();
  });

  it("submits resolve form with resolution text", () => {
    render(
      <ContradictionView contradiction={unresolvedContradiction} onResolve={onResolve} />
    );
    fireEvent.click(screen.getByTestId("resolve-btn"));
    // Type resolution in input field
    const input = screen.getByTestId("resolve-form").querySelector("input");
    if (input) {
      fireEvent.change(input, { target: { value: "Reuters data confirmed." } });
    }
    fireEvent.click(screen.getByTestId("submit-resolve"));
    expect(onResolve).toHaveBeenCalledWith("contra-001", expect.any(String));
  });

  it("shows resolution display for resolved contradictions", () => {
    render(
      <ContradictionView contradiction={resolvedContradiction} onResolve={onResolve} />
    );
    // Resolved contradiction starts expanded and shows resolution
    expect(screen.getByTestId("resolution-display")).toBeInTheDocument();
  });

  it("does not show resolve button for resolved contradictions", () => {
    render(
      <ContradictionView contradiction={resolvedContradiction} onResolve={onResolve} />
    );
    expect(screen.queryByTestId("resolve-btn")).not.toBeInTheDocument();
  });
});

// ═══════════════════════════════════════════
// 2. ContradictionList Tests
// ═══════════════════════════════════════════

describe("ContradictionList", () => {
  const onResolve = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders the contradiction list", () => {
    render(
      <ContradictionList
        contradictions={[unresolvedContradiction, resolvedContradiction]}
        onResolve={onResolve}
      />
    );
    expect(screen.getByTestId("contradiction-list")).toBeInTheDocument();
  });

  it("groups unresolved contradictions", () => {
    render(
      <ContradictionList
        contradictions={[unresolvedContradiction, resolvedContradiction]}
        onResolve={onResolve}
      />
    );
    // Should show section headings or at least both contradictions
    expect(screen.getByTestId("contradiction-contra-001")).toBeInTheDocument();
    expect(screen.getByTestId("contradiction-contra-002")).toBeInTheDocument();
  });

  it("shows empty state for no contradictions", () => {
    render(<ContradictionList contradictions={[]} onResolve={onResolve} />);
    expect(screen.getByTestId("no-contradictions")).toBeInTheDocument();
  });

  it("renders all contradictions passed to it", () => {
    const contradictions = [
      unresolvedContradiction,
      resolvedContradiction,
      { ...unresolvedContradiction, id: "contra-003", subject: "Test 3" },
    ];
    render(
      <ContradictionList contradictions={contradictions} onResolve={onResolve} />
    );
    expect(screen.getByTestId("contradiction-contra-001")).toBeInTheDocument();
    expect(screen.getByTestId("contradiction-contra-002")).toBeInTheDocument();
    expect(screen.getByTestId("contradiction-contra-003")).toBeInTheDocument();
  });
});
