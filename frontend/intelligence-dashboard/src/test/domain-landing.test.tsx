/**
 * T3-F2 Tests — Domain Landing Page Components
 *
 * Tests: DomainCard, WhatsNewPanel, IngestionChart, page integration.
 */
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import React from "react";
import { DomainCard } from "@/components/dashboard/DomainCard";
import { WhatsNewPanel } from "@/components/dashboard/WhatsNewPanel";
import { TopEntitiesBar } from "@/components/dashboard/IngestionChart";
import type { DomainStats, WhatsNewItem } from "@/types/domain";

// Mock next/navigation
const pushMock = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: pushMock }),
  usePathname: () => "/",
}));

// ── DomainCard Tests ──

describe("DomainCard", () => {
  const mockDomain: DomainStats = {
    name: "Geopolitics",
    entityCount: 12847,
    newToday: 42,
    trending: "India-China LAC tensions",
    color: "#3b82f6",
  };

  it("renders domain name", () => {
    render(<DomainCard domain={mockDomain} />);
    expect(screen.getByText("Geopolitics")).toBeInTheDocument();
  });

  it("renders entity count formatted with locale", () => {
    render(<DomainCard domain={mockDomain} />);
    expect(screen.getByText("12,847 entities")).toBeInTheDocument();
  });

  it("renders new today badge", () => {
    render(<DomainCard domain={mockDomain} />);
    expect(screen.getByText("+42 today")).toBeInTheDocument();
  });

  it("renders trending topic", () => {
    render(<DomainCard domain={mockDomain} />);
    expect(screen.getByText(/India-China LAC tensions/)).toBeInTheDocument();
  });

  it("renders domain icon", () => {
    render(<DomainCard domain={mockDomain} />);
    expect(screen.getByText("🌍")).toBeInTheDocument();
  });

  it("navigates on click", () => {
    render(<DomainCard domain={mockDomain} />);
    const card = screen.getByRole("button");
    fireEvent.click(card);
    expect(pushMock).toHaveBeenCalledWith("/domains?d=Geopolitics");
  });

  it("navigates on Enter key", () => {
    pushMock.mockClear();
    render(<DomainCard domain={mockDomain} />);
    const card = screen.getByRole("button");
    fireEvent.keyDown(card, { key: "Enter" });
    expect(pushMock).toHaveBeenCalledWith("/domains?d=Geopolitics");
  });

  it("has aria-label for accessibility", () => {
    render(<DomainCard domain={mockDomain} />);
    const card = screen.getByRole("button");
    expect(card).toHaveAttribute("aria-label");
    expect(card.getAttribute("aria-label")).toContain("Geopolitics");
    expect(card.getAttribute("aria-label")).toContain("12,847");
  });

  it("renders without trending field", () => {
    const domainNoTrending: DomainStats = { ...mockDomain, trending: undefined };
    render(<DomainCard domain={domainNoTrending} />);
    expect(screen.getByText("Geopolitics")).toBeInTheDocument();
    expect(screen.queryByText(/Trending:/)).not.toBeInTheDocument();
  });

  it("renders all 6 domains", () => {
    const allDomains: DomainStats[] = [
      { name: "Geopolitics", entityCount: 100, newToday: 5, color: "#3b82f6" },
      { name: "Economics", entityCount: 200, newToday: 10, color: "#22c55e" },
      { name: "Defense", entityCount: 300, newToday: 15, color: "#ef4444" },
      { name: "Technology", entityCount: 400, newToday: 20, color: "#a855f7" },
      { name: "Climate", entityCount: 500, newToday: 25, color: "#f97316" },
      { name: "Society", entityCount: 600, newToday: 30, color: "#eab308" },
    ];
    const { container } = render(
      <div>
        {allDomains.map((d) => (
          <DomainCard key={d.name} domain={d} />
        ))}
      </div>
    );
    expect(container.querySelectorAll("[role='button']")).toHaveLength(6);
  });
});

// ── WhatsNewPanel Tests ──

describe("WhatsNewPanel", () => {
  it("renders with default items", () => {
    render(<WhatsNewPanel />);
    expect(screen.getByText("What's New (Last 24h)")).toBeInTheDocument();
    // default items include "INS Tushil"
    expect(screen.getByText(/INS Tushil/)).toBeInTheDocument();
  });

  it("renders custom items", () => {
    const items: WhatsNewItem[] = [
      { type: "entity", text: "Custom entity added", time: "5 min ago", icon: "🆕" },
    ];
    render(<WhatsNewPanel items={items} />);
    expect(screen.getByText("Custom entity added")).toBeInTheDocument();
    expect(screen.getByText("5 min ago")).toBeInTheDocument();
  });

  it("renders empty state", () => {
    render(<WhatsNewPanel items={[]} />);
    expect(screen.getByText(/No recent changes/)).toBeInTheDocument();
  });

  it("renders all item types", () => {
    const items: WhatsNewItem[] = [
      { type: "entity", text: "New entity", time: "1m ago", icon: "🆕" },
      { type: "relation", text: "New relation", time: "2m ago", icon: "🔗" },
      { type: "credibility", text: "Score changed", time: "3m ago", icon: "📊" },
      { type: "contradiction", text: "Contradiction found", time: "4m ago", icon: "⚠️" },
      { type: "anomaly", text: "Anomaly detected", time: "5m ago", icon: "🔍" },
    ];
    render(<WhatsNewPanel items={items} />);
    expect(screen.getByText("New entity")).toBeInTheDocument();
    expect(screen.getByText("New relation")).toBeInTheDocument();
    expect(screen.getByText("Score changed")).toBeInTheDocument();
    expect(screen.getByText("Contradiction found")).toBeInTheDocument();
    expect(screen.getByText("Anomaly detected")).toBeInTheDocument();
  });

  it("renders icons as img role for accessibility", () => {
    const items: WhatsNewItem[] = [
      { type: "entity", text: "Test", time: "now", icon: "🆕" },
    ];
    render(<WhatsNewPanel items={items} />);
    const icon = screen.getByRole("img", { name: "entity" });
    expect(icon).toBeInTheDocument();
  });
});

// ── TopEntitiesBar Tests ──

describe("TopEntitiesBar", () => {
  it("renders heading", () => {
    render(<TopEntitiesBar />);
    expect(screen.getByText(/Top Entities by Connections/)).toBeInTheDocument();
  });

  it("renders 5 entities", () => {
    render(<TopEntitiesBar />);
    expect(screen.getByText(/India/)).toBeInTheDocument();
    expect(screen.getByText(/China/)).toBeInTheDocument();
    expect(screen.getByText(/Narendra Modi/)).toBeInTheDocument();
    expect(screen.getByText(/Adani Group/)).toBeInTheDocument();
    expect(screen.getByText(/DRDO/)).toBeInTheDocument();
  });

  it("renders connection counts", () => {
    render(<TopEntitiesBar />);
    expect(screen.getByText("1,832")).toBeInTheDocument();
    expect(screen.getByText("1,650")).toBeInTheDocument();
  });
});
