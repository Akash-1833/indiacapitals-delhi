/**
 * TATVA T4 — TimelineSlider + TemporalGraph tests.
 *
 * Tests per T4-F5 spec:
 * □ TimelineSlider renders with date range and controls
 * □ Play/pause toggle works
 * □ Step forward/back changes date
 * □ Reset returns to start date
 * □ Event markers rendered on slider
 * □ TemporalGraph filters entities by date
 * □ Active entity count and relationship count displayed
 * □ Relationship type summary badges shown
 * □ Entity grid renders with domain colors
 * □ No-entities empty state renders
 */

import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import React from "react";
import { TimelineSlider } from "@/components/graph/TimelineSlider";
import { TemporalGraph } from "@/components/graph/TemporalGraph";
import type { TatvaEntity, TatvaRelationship } from "@/types/domain";

// ── Test Data ──

const startDate = "2020-01-01";
const endDate = "2025-12-31";
const currentDate = "2023-06-15";

const eventDates = [
  "2020-06-15",
  "2022-03-01",
  "2023-09-10",
];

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
  {
    id: "ent-003",
    canonicalName: "DRDO",
    type: "ORGANIZATION",
    domain: "Defense",
    credibilityScore: 0.90,
  },
  {
    id: "ent-004",
    canonicalName: "Rafale",
    type: "TECHNOLOGY",
    domain: "Defense",
    credibilityScore: 0.88,
  },
];

const testRelationships: TatvaRelationship[] = [
  {
    id: "rel-001",
    sourceId: "ent-001",
    sourceName: "India",
    targetId: "ent-002",
    targetName: "China",
    type: "DISPUTES_WITH",
    credibilityScore: 0.90,
    validFrom: "2020-06-15",
    validTo: "2024-12-31",
  },
  {
    id: "rel-002",
    sourceId: "ent-001",
    sourceName: "India",
    targetId: "ent-003",
    targetName: "DRDO",
    type: "FUNDS",
    credibilityScore: 0.92,
    validFrom: "2018-01-01",
  },
  {
    id: "rel-003",
    sourceId: "ent-003",
    sourceName: "DRDO",
    targetId: "ent-004",
    targetName: "Rafale",
    type: "PROCURES",
    credibilityScore: 0.85,
    validFrom: "2025-01-01",
    validTo: "2025-06-30",
  },
];

// ═══════════════════════════════════════════
// 1. TimelineSlider Tests
// ═══════════════════════════════════════════

describe("TimelineSlider", () => {
  const onDateChange = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders the timeline slider", () => {
    render(
      <TimelineSlider
        startDate={startDate}
        endDate={endDate}
        currentDate={currentDate}
        onDateChange={onDateChange}
        eventDates={eventDates}
      />
    );
    expect(screen.getByTestId("timeline-slider")).toBeInTheDocument();
  });

  it("displays current date", () => {
    render(
      <TimelineSlider
        startDate={startDate}
        endDate={endDate}
        currentDate={currentDate}
        onDateChange={onDateChange}
      />
    );
    expect(screen.getByTestId("current-date-display")).toBeInTheDocument();
  });

  it("renders control buttons", () => {
    render(
      <TimelineSlider
        startDate={startDate}
        endDate={endDate}
        currentDate={currentDate}
        onDateChange={onDateChange}
      />
    );
    expect(screen.getByTestId("reset-btn")).toBeInTheDocument();
    expect(screen.getByTestId("step-back-btn")).toBeInTheDocument();
    expect(screen.getByTestId("play-pause-btn")).toBeInTheDocument();
    expect(screen.getByTestId("step-forward-btn")).toBeInTheDocument();
  });

  it("renders the range slider", () => {
    render(
      <TimelineSlider
        startDate={startDate}
        endDate={endDate}
        currentDate={currentDate}
        onDateChange={onDateChange}
      />
    );
    expect(screen.getByTestId("timeline-range")).toBeInTheDocument();
  });

  it("shows start and end date labels", () => {
    render(
      <TimelineSlider
        startDate={startDate}
        endDate={endDate}
        currentDate={currentDate}
        onDateChange={onDateChange}
      />
    );
    expect(screen.getByTestId("start-date-label")).toBeInTheDocument();
    expect(screen.getByTestId("end-date-label")).toBeInTheDocument();
  });

  it("renders event markers on the slider", () => {
    render(
      <TimelineSlider
        startDate={startDate}
        endDate={endDate}
        currentDate={currentDate}
        onDateChange={onDateChange}
        eventDates={eventDates}
      />
    );
    expect(screen.getByTestId("event-marker-0")).toBeInTheDocument();
    expect(screen.getByTestId("event-marker-1")).toBeInTheDocument();
    expect(screen.getByTestId("event-marker-2")).toBeInTheDocument();
  });

  it("calls onDateChange when reset button clicked", () => {
    render(
      <TimelineSlider
        startDate={startDate}
        endDate={endDate}
        currentDate={currentDate}
        onDateChange={onDateChange}
      />
    );
    fireEvent.click(screen.getByTestId("reset-btn"));
    expect(onDateChange).toHaveBeenCalledWith(startDate);
  });

  it("calls onDateChange when step forward clicked", () => {
    render(
      <TimelineSlider
        startDate={startDate}
        endDate={endDate}
        currentDate={currentDate}
        onDateChange={onDateChange}
      />
    );
    fireEvent.click(screen.getByTestId("step-forward-btn"));
    expect(onDateChange).toHaveBeenCalled();
  });

  it("calls onDateChange when step back clicked", () => {
    render(
      <TimelineSlider
        startDate={startDate}
        endDate={endDate}
        currentDate={currentDate}
        onDateChange={onDateChange}
      />
    );
    fireEvent.click(screen.getByTestId("step-back-btn"));
    expect(onDateChange).toHaveBeenCalled();
  });

  it("toggles play/pause on button click", () => {
    render(
      <TimelineSlider
        startDate={startDate}
        endDate={endDate}
        currentDate={currentDate}
        onDateChange={onDateChange}
      />
    );
    const btn = screen.getByTestId("play-pause-btn");
    // Initially showing play icon
    fireEvent.click(btn);
    // Now playing — advance timer
    act(() => {
      vi.advanceTimersByTime(600);
    });
    expect(onDateChange).toHaveBeenCalled();
  });
});

// ═══════════════════════════════════════════
// 2. TemporalGraph Tests
// ═══════════════════════════════════════════

describe("TemporalGraph", () => {
  const onEntityClick = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders the temporal graph", () => {
    render(
      <TemporalGraph
        entities={testEntities}
        relationships={testRelationships}
        currentDate={currentDate}
        onEntityClick={onEntityClick}
      />
    );
    expect(screen.getByTestId("temporal-graph")).toBeInTheDocument();
  });

  it("shows active entity count", () => {
    render(
      <TemporalGraph
        entities={testEntities}
        relationships={testRelationships}
        currentDate={currentDate}
        onEntityClick={onEntityClick}
      />
    );
    expect(screen.getByTestId("active-entity-count")).toBeInTheDocument();
  });

  it("shows active relationship count", () => {
    render(
      <TemporalGraph
        entities={testEntities}
        relationships={testRelationships}
        currentDate={currentDate}
        onEntityClick={onEntityClick}
      />
    );
    expect(screen.getByTestId("active-rel-count")).toBeInTheDocument();
  });

  it("filters relationships by current date", () => {
    render(
      <TemporalGraph
        entities={testEntities}
        relationships={testRelationships}
        currentDate={currentDate}
        onEntityClick={onEntityClick}
      />
    );
    const relCount = screen.getByTestId("active-rel-count");
    expect(relCount.textContent).toContain("2");
  });

  it("shows relationship type summary badges", () => {
    render(
      <TemporalGraph
        entities={testEntities}
        relationships={testRelationships}
        currentDate={currentDate}
        onEntityClick={onEntityClick}
      />
    );
    expect(screen.getByTestId("rel-type-summary")).toBeInTheDocument();
  });

  it("renders entity grid for active entities", () => {
    render(
      <TemporalGraph
        entities={testEntities}
        relationships={testRelationships}
        currentDate={currentDate}
        onEntityClick={onEntityClick}
      />
    );
    expect(screen.getByTestId("entity-grid")).toBeInTheDocument();
  });

  it("calls onEntityClick when entity is clicked", () => {
    render(
      <TemporalGraph
        entities={testEntities}
        relationships={testRelationships}
        currentDate={currentDate}
        onEntityClick={onEntityClick}
      />
    );
    const indiaCard = screen.getByTestId("temporal-entity-ent-001");
    fireEvent.click(indiaCard);
    expect(onEntityClick).toHaveBeenCalled();
  });

  it("shows active relationships list", () => {
    render(
      <TemporalGraph
        entities={testEntities}
        relationships={testRelationships}
        currentDate={currentDate}
        onEntityClick={onEntityClick}
      />
    );
    expect(screen.getByTestId("active-relationships")).toBeInTheDocument();
  });

  it("shows no active entities when date is out of range", () => {
    render(
      <TemporalGraph
        entities={testEntities}
        relationships={testRelationships}
        currentDate="2010-01-01"
        onEntityClick={onEntityClick}
      />
    );
    expect(screen.getByTestId("no-active-entities")).toBeInTheDocument();
  });

  it("shows different entities for different dates", () => {
    render(
      <TemporalGraph
        entities={testEntities}
        relationships={testRelationships}
        currentDate="2025-03-01"
        onEntityClick={onEntityClick}
      />
    );
    expect(screen.getByTestId("temporal-entity-ent-003")).toBeInTheDocument();
    expect(screen.getByTestId("temporal-entity-ent-004")).toBeInTheDocument();
  });
});
