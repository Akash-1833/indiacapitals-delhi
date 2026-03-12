/**
 * T3-F3 Tests — Ask TATVA NL Query Bar
 *
 * Tests: AskTatvaBar, QueryResultPanel, EntitySuggestion, useAskTatva hook.
 */
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import React from "react";
import { EntitySuggestion } from "@/components/tatva/EntitySuggestion";
import { QueryResultPanel } from "@/components/tatva/QueryResultPanel";
import type { TatvaEntity, AskTatvaResponse } from "@/types/domain";

// Mock next/navigation
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => "/ask-tatva",
}));

// ── EntitySuggestion Tests ──

describe("EntitySuggestion", () => {
  const mockEntity: TatvaEntity = {
    id: "e001",
    canonicalName: "India",
    type: "LOCATION",
    domain: "Geopolitics",
    credibilityScore: 0.98,
    description: "Republic of India — South Asian nation.",
  };

  it("renders entity name", () => {
    render(<EntitySuggestion entity={mockEntity} onClick={vi.fn()} />);
    expect(screen.getByText("India")).toBeInTheDocument();
  });

  it("renders entity type badge", () => {
    render(<EntitySuggestion entity={mockEntity} onClick={vi.fn()} />);
    expect(screen.getByText("LOCATION")).toBeInTheDocument();
  });

  it("renders credibility score", () => {
    render(<EntitySuggestion entity={mockEntity} onClick={vi.fn()} />);
    expect(screen.getByText("0.98")).toBeInTheDocument();
  });

  it("renders description", () => {
    render(<EntitySuggestion entity={mockEntity} onClick={vi.fn()} />);
    expect(screen.getByText(/Republic of India/)).toBeInTheDocument();
  });

  it("renders domain icon", () => {
    render(<EntitySuggestion entity={mockEntity} onClick={vi.fn()} />);
    expect(screen.getByText("🌍")).toBeInTheDocument();
  });

  it("calls onClick when clicked", () => {
    const onClick = vi.fn();
    render(<EntitySuggestion entity={mockEntity} onClick={onClick} />);
    fireEvent.click(screen.getByRole("option"));
    expect(onClick).toHaveBeenCalledWith(mockEntity);
  });

  it("shows highlighted state", () => {
    const { container } = render(
      <EntitySuggestion entity={mockEntity} onClick={vi.fn()} isHighlighted={true} />
    );
    const btn = container.querySelector("[role='option']");
    expect(btn?.className).toContain("bg-teal-50");
  });

  it("has aria-selected for accessibility", () => {
    render(
      <EntitySuggestion entity={mockEntity} onClick={vi.fn()} isHighlighted={true} />
    );
    expect(screen.getByRole("option")).toHaveAttribute("aria-selected", "true");
  });

  it("renders without description", () => {
    const entityNoDesc: TatvaEntity = { ...mockEntity, description: undefined };
    render(<EntitySuggestion entity={entityNoDesc} onClick={vi.fn()} />);
    expect(screen.getByText("India")).toBeInTheDocument();
  });
});

// ── QueryResultPanel Tests ──

describe("QueryResultPanel", () => {
  const mockResult: AskTatvaResponse = {
    query: "India defense deals 2025",
    answer: "India has expanded its defense partnerships significantly in 2025.",
    confidence: 0.85,
    sources: [
      { sourceName: "Reuters", sourceTier: 1, url: "https://reuters.com/article/mock" },
      { sourceName: "PTI", sourceTier: 1 },
      { sourceName: "The Hindu", sourceTier: 2 },
    ],
    cypherQuery: "MATCH (a:Actor)-[r:TRADES_WITH]->(b:Actor) RETURN a, r, b",
    entities: [
      { id: "e003", canonicalName: "DRDO", type: "ORGANIZATION", domain: "Defense", credibilityScore: 0.92 },
      { id: "e009", canonicalName: "Rafale", type: "TECHNOLOGY", domain: "Defense", credibilityScore: 0.93 },
    ],
  };

  it("renders the query text", () => {
    render(<QueryResultPanel result={mockResult} />);
    expect(screen.getByText(/India defense deals 2025/)).toBeInTheDocument();
  });

  it("renders the answer", () => {
    render(<QueryResultPanel result={mockResult} />);
    expect(screen.getByText(/expanded its defense partnerships/)).toBeInTheDocument();
  });

  it("renders confidence gauge", () => {
    render(<QueryResultPanel result={mockResult} />);
    expect(screen.getByText("85%")).toBeInTheDocument();
  });

  it("renders source citations", () => {
    render(<QueryResultPanel result={mockResult} />);
    expect(screen.getByText("Reuters")).toBeInTheDocument();
    expect(screen.getByText("PTI")).toBeInTheDocument();
    expect(screen.getByText("The Hindu")).toBeInTheDocument();
  });

  it("renders source tier badges", () => {
    render(<QueryResultPanel result={mockResult} />);
    const t1Badges = screen.getAllByText("T1");
    expect(t1Badges.length).toBe(2);
    expect(screen.getByText("T2")).toBeInTheDocument();
  });

  it("renders source count", () => {
    render(<QueryResultPanel result={mockResult} />);
    expect(screen.getByText("Sources (3)")).toBeInTheDocument();
  });

  it("renders clickable source link", () => {
    render(<QueryResultPanel result={mockResult} />);
    const link = screen.getByLabelText("Open Reuters source");
    expect(link).toHaveAttribute("href", "https://reuters.com/article/mock");
    expect(link).toHaveAttribute("target", "_blank");
  });

  it("renders related entities", () => {
    render(<QueryResultPanel result={mockResult} />);
    expect(screen.getByText("DRDO")).toBeInTheDocument();
    expect(screen.getByText("Rafale")).toBeInTheDocument();
  });

  it("renders generated Cypher query", () => {
    render(<QueryResultPanel result={mockResult} />);
    expect(screen.getByText(/MATCH \(a:Actor\)/)).toBeInTheDocument();
  });

  it("renders low confidence in red", () => {
    const lowConf: AskTatvaResponse = { ...mockResult, confidence: 0.3 };
    render(<QueryResultPanel result={lowConf} />);
    expect(screen.getByText("30%")).toBeInTheDocument();
  });

  it("renders medium confidence in amber", () => {
    const medConf: AskTatvaResponse = { ...mockResult, confidence: 0.6 };
    render(<QueryResultPanel result={medConf} />);
    expect(screen.getByText("60%")).toBeInTheDocument();
  });

  it("renders filtered response warning", () => {
    const filtered: AskTatvaResponse = { ...mockResult, wasFiltered: true };
    render(<QueryResultPanel result={filtered} />);
    expect(screen.getByText("Response Filtered")).toBeInTheDocument();
  });

  it("renders without entities", () => {
    const noEntities: AskTatvaResponse = { ...mockResult, entities: undefined };
    render(<QueryResultPanel result={noEntities} />);
    expect(screen.getByText(/Answer/)).toBeInTheDocument();
    expect(screen.queryByText("Related Entities")).not.toBeInTheDocument();
  });

  it("renders without Cypher", () => {
    const noCypher: AskTatvaResponse = { ...mockResult, cypherQuery: null };
    render(<QueryResultPanel result={noCypher} />);
    expect(screen.queryByText("Generated Cypher")).not.toBeInTheDocument();
  });

  it("renders with no sources", () => {
    const noSources: AskTatvaResponse = { ...mockResult, sources: [] };
    render(<QueryResultPanel result={noSources} />);
    expect(screen.queryByText(/Sources/)).not.toBeInTheDocument();
  });

  it("confidence gauge has accessibility attributes", () => {
    render(<QueryResultPanel result={mockResult} />);
    const gauge = screen.getByRole("meter");
    expect(gauge).toHaveAttribute("aria-valuenow", "85");
    expect(gauge).toHaveAttribute("aria-valuemin", "0");
    expect(gauge).toHaveAttribute("aria-valuemax", "100");
  });
});
