import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, within } from "@testing-library/react";
import React from "react";
import { CredibilityGauge } from "@/components/tatva/CredibilityGauge";
import { SourceList } from "@/components/tatva/SourceList";
import { RelationshipList } from "@/components/tatva/RelationshipList";
import { EntityTimeline, type TimelineEvent } from "@/components/tatva/EntityTimeline";
import { EntityCard } from "@/components/tatva/EntityCard";
import type { TatvaEntity, TatvaRelationship, SourceCitation } from "@/types/domain";

// ── Fixtures ──

const mockEntity: TatvaEntity = {
  id: "ent-india",
  canonicalName: "India",
  type: "LOCATION",
  domain: "Geopolitics",
  credibilityScore: 0.92,
  description: "Republic of India, South Asian nation with diverse geopolitical interests.",
  aliases: ["Bharat", "Republic of India"],
  sourceCount: 120,
  relationshipCount: 47,
  updatedAt: "2026-03-09",
};

const lowCredEntity: TatvaEntity = {
  ...mockEntity,
  id: "ent-unknown",
  canonicalName: "Suspicious Entity",
  credibilityScore: 0.2,
  description: "An unverified claim from anonymous source",
};

const mockSources: SourceCitation[] = [
  { sourceName: "Reuters", sourceTier: 1, url: "https://reuters.com/article/1", publicationDate: "2026-03-09" },
  { sourceName: "NDTV", sourceTier: 2, url: "https://ndtv.com/article/1", publicationDate: "2026-03-08" },
  { sourceName: "Anonymous Blog", sourceTier: 5 },
];

const mockRelationships: TatvaRelationship[] = [
  {
    id: "rel-1",
    sourceId: "ent-india",
    sourceName: "India",
    targetId: "ent-china",
    targetName: "China",
    type: "DISPUTES_WITH",
    description: "India disputes territorial claims with China along the LAC",
    credibilityScore: 0.88,
    validFrom: "1962-01-01",
    isNegated: false,
  },
  {
    id: "rel-2",
    sourceId: "ent-india",
    sourceName: "India",
    targetId: "ent-usa",
    targetName: "USA",
    type: "TRADES_WITH",
    credibilityScore: 0.95,
    validFrom: "1947-01-01",
    isNegated: false,
  },
  {
    id: "rel-neg",
    sourceId: "ent-india",
    sourceName: "India",
    targetId: "ent-treaty",
    targetName: "RCEP Treaty",
    type: "SIGNS",
    credibilityScore: 0.90,
    isNegated: true,
  },
];

const mockTimeline: TimelineEvent[] = [
  { id: "ev-1", date: "2026-03-09", title: "New defense agreement signed", type: "event" },
  { id: "ev-2", date: "2026-03-08", title: "Entity credibility updated", type: "update" },
  { id: "ev-3", date: "2026-03-01", title: "Entity first ingested", type: "creation" },
];

// ═══════════════════════════════════════════
// 1. CredibilityGauge Tests
// ═══════════════════════════════════════════

describe("CredibilityGauge", () => {
  it("renders percentage text", () => {
    render(<CredibilityGauge score={0.92} />);
    expect(screen.getByTestId("score-text")).toHaveTextContent("92%");
  });

  it("shows 'High' label for score >= 0.8", () => {
    render(<CredibilityGauge score={0.85} />);
    expect(screen.getByTestId("score-label")).toHaveTextContent("High");
  });

  it("shows 'Moderate' label for score >= 0.5", () => {
    render(<CredibilityGauge score={0.6} />);
    expect(screen.getByTestId("score-label")).toHaveTextContent("Moderate");
  });

  it("shows 'Low' label for score >= 0.3 and < 0.5", () => {
    render(<CredibilityGauge score={0.35} />);
    expect(screen.getByTestId("score-label")).toHaveTextContent("Low");
  });

  it("shows 'Very Low' label for score < 0.3", () => {
    render(<CredibilityGauge score={0.15} />);
    expect(screen.getByTestId("score-label")).toHaveTextContent("Very Low");
  });

  it("shows warning for score < 0.3", () => {
    render(<CredibilityGauge score={0.2} />);
    expect(screen.getByTestId("low-credibility-warning")).toHaveTextContent("Low Confidence");
  });

  it("does NOT show warning for score >= 0.3", () => {
    render(<CredibilityGauge score={0.5} />);
    expect(screen.queryByTestId("low-credibility-warning")).not.toBeInTheDocument();
  });

  it("has role='meter' with aria attributes", () => {
    render(<CredibilityGauge score={0.75} />);
    const meter = screen.getByRole("meter");
    expect(meter).toHaveAttribute("aria-valuenow", "75");
    expect(meter).toHaveAttribute("aria-valuemin", "0");
    expect(meter).toHaveAttribute("aria-valuemax", "100");
  });

  it("respects showLabel=false", () => {
    render(<CredibilityGauge score={0.9} showLabel={false} />);
    expect(screen.queryByTestId("score-label")).not.toBeInTheDocument();
  });

  it("renders SVG score arc", () => {
    render(<CredibilityGauge score={0.5} />);
    expect(screen.getByTestId("score-arc")).toBeInTheDocument();
  });
});

// ═══════════════════════════════════════════
// 2. SourceList Tests
// ═══════════════════════════════════════════

describe("SourceList", () => {
  it("renders sources with tier badges", () => {
    render(<SourceList sources={mockSources} />);
    const badges = screen.getAllByTestId("tier-badge");
    expect(badges.length).toBe(3);
    expect(badges[0]).toHaveTextContent("T1");
    expect(badges[1]).toHaveTextContent("T2");
    expect(badges[2]).toHaveTextContent("T5");
  });

  it("renders source names", () => {
    render(<SourceList sources={mockSources} />);
    expect(screen.getByText("Reuters")).toBeInTheDocument();
    expect(screen.getByText("NDTV")).toBeInTheDocument();
    expect(screen.getByText("Anonymous Blog")).toBeInTheDocument();
  });

  it("renders source count", () => {
    render(<SourceList sources={mockSources} />);
    expect(screen.getByText("Sources (3)")).toBeInTheDocument();
  });

  it("renders external links for sources with URL", () => {
    render(<SourceList sources={mockSources} />);
    const links = screen.getAllByRole("link");
    // Reuters and NDTV have URLs, Anonymous Blog doesn't
    expect(links.length).toBe(2);
    expect(links[0]).toHaveAttribute("href", "https://reuters.com/article/1");
  });

  it("renders publication dates", () => {
    render(<SourceList sources={mockSources} />);
    expect(screen.getByText("2026-03-09")).toBeInTheDocument();
    expect(screen.getByText("2026-03-08")).toBeInTheDocument();
  });

  it("shows empty state when no sources", () => {
    render(<SourceList sources={[]} />);
    expect(screen.getByTestId("no-sources")).toHaveTextContent("No sources available");
  });
});

// ═══════════════════════════════════════════
// 3. RelationshipList Tests
// ═══════════════════════════════════════════

describe("RelationshipList", () => {
  it("renders relationships", () => {
    render(<RelationshipList relationships={mockRelationships} />);
    expect(screen.getByTestId("relationship-list")).toBeInTheDocument();
  });

  it("shows relationship count", () => {
    render(<RelationshipList relationships={mockRelationships} />);
    expect(screen.getByText("Key Relationships (3)")).toBeInTheDocument();
  });

  it("shows relationship type badges", () => {
    render(<RelationshipList relationships={mockRelationships} />);
    const types = screen.getAllByTestId("relationship-type");
    expect(types[0]).toHaveTextContent("DISPUTES WITH");
    expect(types[1]).toHaveTextContent("TRADES WITH");
  });

  it("shows plain language descriptions", () => {
    render(<RelationshipList relationships={mockRelationships} />);
    const descriptions = screen.getAllByTestId("plain-language");
    // First relationship has explicit description
    expect(descriptions[0]).toHaveTextContent("India disputes territorial claims with China along the LAC");
    // Second generates auto plain language
    expect(descriptions[1]).toHaveTextContent("India trades with USA");
  });

  it("shows negation badge for negated relationships", () => {
    render(<RelationshipList relationships={mockRelationships} />);
    const negationBadges = screen.getAllByTestId("negation-badge");
    expect(negationBadges.length).toBe(1);
    expect(negationBadges[0]).toHaveTextContent("NEGATED");
  });

  it("generates plain language with negation", () => {
    render(<RelationshipList relationships={mockRelationships} />);
    const descriptions = screen.getAllByTestId("plain-language");
    // The negated one: "India does NOT signs RCEP Treaty"
    expect(descriptions[2]).toHaveTextContent("does NOT");
  });

  it("limits displayed items to maxItems", () => {
    const manyRels = Array.from({ length: 15 }, (_, i) => ({
      ...mockRelationships[0],
      id: `rel-${i}`,
    }));
    render(<RelationshipList relationships={manyRels} maxItems={5} />);
    const descriptions = screen.getAllByTestId("plain-language");
    expect(descriptions.length).toBe(5);
    expect(screen.getByText("+ 10 more relationships")).toBeInTheDocument();
  });

  it("shows empty state when no relationships", () => {
    render(<RelationshipList relationships={[]} />);
    expect(screen.getByTestId("no-relationships")).toHaveTextContent("No relationships found");
  });
});

// ═══════════════════════════════════════════
// 4. EntityTimeline Tests
// ═══════════════════════════════════════════

describe("EntityTimeline", () => {
  it("renders timeline events", () => {
    render(<EntityTimeline events={mockTimeline} />);
    expect(screen.getByTestId("entity-timeline")).toBeInTheDocument();
  });

  it("shows event count", () => {
    render(<EntityTimeline events={mockTimeline} />);
    expect(screen.getByText("Timeline (3)")).toBeInTheDocument();
  });

  it("renders event titles", () => {
    render(<EntityTimeline events={mockTimeline} />);
    expect(screen.getByText("New defense agreement signed")).toBeInTheDocument();
    expect(screen.getByText("Entity credibility updated")).toBeInTheDocument();
    expect(screen.getByText("Entity first ingested")).toBeInTheDocument();
  });

  it("shows event dates", () => {
    render(<EntityTimeline events={mockTimeline} />);
    expect(screen.getByText("2026-03-09")).toBeInTheDocument();
    expect(screen.getByText("2026-03-08")).toBeInTheDocument();
    expect(screen.getByText("2026-03-01")).toBeInTheDocument();
  });

  it("shows event type badges", () => {
    render(<EntityTimeline events={mockTimeline} />);
    const badges = screen.getAllByTestId("event-type-badge");
    expect(badges[0]).toHaveTextContent("Event");
    expect(badges[1]).toHaveTextContent("Updated");
    expect(badges[2]).toHaveTextContent("Created");
  });

  it("renders timeline dots", () => {
    render(<EntityTimeline events={mockTimeline} />);
    const dots = screen.getAllByTestId("timeline-dot");
    expect(dots.length).toBe(3);
  });

  it("shows empty state when no events", () => {
    render(<EntityTimeline events={[]} />);
    expect(screen.getByTestId("no-timeline")).toBeInTheDocument();
    expect(screen.getByText("No timeline events")).toBeInTheDocument();
  });
});

// ═══════════════════════════════════════════
// 5. EntityCard Tests (integration)
// ═══════════════════════════════════════════

describe("EntityCard", () => {
  const onClose = vi.fn();
  const onWatchlist = vi.fn();
  const onReport = vi.fn();
  const onAlert = vi.fn();

  beforeEach(() => vi.clearAllMocks());

  it("renders entity card with name and type", () => {
    render(<EntityCard entity={mockEntity} />);
    expect(screen.getByTestId("entity-card")).toBeInTheDocument();
    // "India" appears in heading and also as part of alias "Republic of India"
    const heading = screen.getByRole("heading", { level: 2 });
    expect(heading).toHaveTextContent("India");
    expect(screen.getByText("LOCATION")).toBeInTheDocument();
  });

  it("shows credibility gauge in header", () => {
    render(<EntityCard entity={mockEntity} />);
    expect(screen.getByTestId("credibility-gauge")).toBeInTheDocument();
    expect(screen.getByTestId("score-text")).toHaveTextContent("92%");
  });

  it("shows low credibility warning for score < 0.3", () => {
    render(<EntityCard entity={lowCredEntity} />);
    expect(screen.getByTestId("low-credibility-warning")).toBeInTheDocument();
  });

  it("shows domain badge", () => {
    render(<EntityCard entity={mockEntity} />);
    expect(screen.getByText("Geopolitics")).toBeInTheDocument();
  });

  it("shows description in overview tab", () => {
    render(<EntityCard entity={mockEntity} />);
    // Full description text is unique (longer than just "Republic of India")
    expect(screen.getByText(/South Asian nation with diverse geopolitical/)).toBeInTheDocument();
  });

  it("shows aliases", () => {
    render(<EntityCard entity={mockEntity} />);
    expect(screen.getByText("Bharat")).toBeInTheDocument();
    expect(screen.getByText("Republic of India")).toBeInTheDocument();
  });

  it("has tabs for overview, sources, relationships, timeline", () => {
    render(<EntityCard entity={mockEntity} />);
    const tabs = screen.getAllByRole("tab");
    expect(tabs.length).toBe(4);
    expect(tabs[0]).toHaveTextContent("Overview");
    expect(tabs[1]).toHaveTextContent("Sources");
    expect(tabs[2]).toHaveTextContent("Relations");
    expect(tabs[3]).toHaveTextContent("Timeline");
  });

  it("switching to Sources tab shows SourceList", () => {
    render(<EntityCard entity={mockEntity} sources={mockSources} />);
    fireEvent.click(screen.getByText("Sources"));
    expect(screen.getByTestId("source-list")).toBeInTheDocument();
    expect(screen.getByText("Reuters")).toBeInTheDocument();
  });

  it("switching to Relations tab shows RelationshipList", () => {
    render(<EntityCard entity={mockEntity} relationships={mockRelationships} />);
    fireEvent.click(screen.getByText("Relations"));
    expect(screen.getByTestId("relationship-list")).toBeInTheDocument();
  });

  it("switching to Timeline tab shows EntityTimeline", () => {
    render(<EntityCard entity={mockEntity} timelineEvents={mockTimeline} />);
    fireEvent.click(screen.getByText("Timeline"));
    expect(screen.getByTestId("entity-timeline")).toBeInTheDocument();
  });

  it("close button calls onClose", () => {
    render(<EntityCard entity={mockEntity} onClose={onClose} />);
    fireEvent.click(screen.getByLabelText("Close entity card"));
    expect(onClose).toHaveBeenCalled();
  });

  it("watchlist toggle works", () => {
    render(<EntityCard entity={mockEntity} onAddToWatchlist={onWatchlist} />);
    const btn = screen.getByTestId("watchlist-btn");
    expect(btn).toHaveTextContent("Watch");
    fireEvent.click(btn);
    expect(onWatchlist).toHaveBeenCalledWith("ent-india");
    expect(btn).toHaveTextContent("Watching");
  });

  it("generate report button calls handler", () => {
    render(<EntityCard entity={mockEntity} onGenerateReport={onReport} />);
    fireEvent.click(screen.getByLabelText("Generate report"));
    expect(onReport).toHaveBeenCalledWith("ent-india");
  });

  it("set alert button calls handler", () => {
    render(<EntityCard entity={mockEntity} onSetAlert={onAlert} />);
    fireEvent.click(screen.getByLabelText("Set alert"));
    expect(onAlert).toHaveBeenCalledWith("ent-india");
  });

  it("shows source and relationship counts in header", () => {
    render(<EntityCard entity={mockEntity} />);
    expect(screen.getByText("120 sources")).toBeInTheDocument();
    expect(screen.getByText("47 relations")).toBeInTheDocument();
  });
});
