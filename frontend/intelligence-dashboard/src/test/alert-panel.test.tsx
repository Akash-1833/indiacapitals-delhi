import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, within, waitFor } from "@testing-library/react";
import React from "react";
import type { TatvaAlert, DomainName } from "@/types/domain";
import { AlertBadge } from "@/components/dashboard/AlertBadge";
import { AlertCard, PRIORITY_STYLES } from "@/components/dashboard/AlertCard";
import { AlertPanel } from "@/components/dashboard/AlertPanel";

// ── Fixtures ──

const makeAlert = (overrides: Partial<TatvaAlert> = {}): TatvaAlert => ({
  id: "alert-001",
  type: "ANOMALY_ALERT",
  priority: "CRITICAL",
  message: "Spike in South China Sea naval activity mentions — 340% above baseline.",
  domain: "Defense" as DomainName,
  createdAt: new Date().toISOString(),
  acknowledged: false,
  ...overrides,
});

const mockAlerts: TatvaAlert[] = [
  makeAlert({ id: "a001", type: "ANOMALY_ALERT", priority: "CRITICAL", message: "Naval spike detected", domain: "Defense" }),
  makeAlert({ id: "a002", type: "CONTRADICTION_ALERT", priority: "WARNING", message: "GDP conflict 6.8% vs 7.2%", domain: "Economics" }),
  makeAlert({ id: "a003", type: "ENTITY_ALERT", priority: "INFO", message: "New entity: Project Kusha", domain: "Defense" }),
  makeAlert({ id: "a004", type: "TREND_ALERT", priority: "WARNING", message: "Semiconductor supply chain trend", domain: "Technology" }),
  makeAlert({ id: "a005", type: "RELATIONSHIP_ALERT", priority: "FLASH", message: "Alliance: India-France submarine transfer", domain: "Defense" }),
];

// ─────────────────────────────────────────
// AlertBadge tests
// ─────────────────────────────────────────

describe("AlertBadge", () => {
  it("renders badge with count", () => {
    render(<AlertBadge count={5} />);
    expect(screen.getByTestId("alert-badge")).toBeInTheDocument();
    expect(screen.getByTestId("alert-badge-count")).toHaveTextContent("5");
  });

  it("shows no count badge when count is 0", () => {
    render(<AlertBadge count={0} />);
    expect(screen.getByTestId("alert-badge")).toBeInTheDocument();
    expect(screen.queryByTestId("alert-badge-count")).not.toBeInTheDocument();
  });

  it("caps count display at 99+", () => {
    render(<AlertBadge count={150} />);
    expect(screen.getByTestId("alert-badge-count")).toHaveTextContent("99+");
  });

  it("has aria-label with count", () => {
    render(<AlertBadge count={3} />);
    expect(screen.getByLabelText("3 unread alerts")).toBeInTheDocument();
  });

  it("has aria-label for zero count", () => {
    render(<AlertBadge count={0} />);
    expect(screen.getByLabelText("No unread alerts")).toBeInTheDocument();
  });

  it("calls onClick when clicked", () => {
    const onClick = vi.fn();
    render(<AlertBadge count={5} onClick={onClick} />);
    fireEvent.click(screen.getByTestId("alert-badge"));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});

// ─────────────────────────────────────────
// AlertCard tests
// ─────────────────────────────────────────

describe("AlertCard", () => {
  const onAck = vi.fn();

  beforeEach(() => {
    onAck.mockClear();
  });

  it("renders with CRITICAL priority styling", () => {
    const alert = makeAlert({ priority: "CRITICAL" });
    render(<AlertCard alert={alert} onAcknowledge={onAck} />);
    const card = screen.getByTestId("alert-card-alert-001");
    expect(card).toHaveAttribute("data-priority", "CRITICAL");
    expect(card).toBeInTheDocument();
  });

  it("renders with INFO priority", () => {
    const alert = makeAlert({ id: "info-1", priority: "INFO", message: "Info alert message" });
    render(<AlertCard alert={alert} onAcknowledge={onAck} />);
    expect(screen.getByTestId("alert-card-info-1")).toHaveAttribute("data-priority", "INFO");
  });

  it("renders with WARNING priority", () => {
    const alert = makeAlert({ id: "warn-1", priority: "WARNING", message: "Warning alert" });
    render(<AlertCard alert={alert} onAcknowledge={onAck} />);
    expect(screen.getByTestId("alert-card-warn-1")).toHaveAttribute("data-priority", "WARNING");
  });

  it("renders with FLASH priority", () => {
    const alert = makeAlert({ id: "flash-1", priority: "FLASH", message: "Flash alert" });
    render(<AlertCard alert={alert} onAcknowledge={onAck} />);
    expect(screen.getByTestId("alert-card-flash-1")).toHaveAttribute("data-priority", "FLASH");
  });

  it("displays priority color strip with correct color", () => {
    const alert = makeAlert({ priority: "FLASH" });
    render(<AlertCard alert={alert} onAcknowledge={onAck} />);
    const strip = screen.getByTestId("priority-strip-alert-001");
    expect(strip.style.backgroundColor).toMatch(/rgb\(239, 68, 68\)|#ef4444/);
  });

  it("shows alert message text", () => {
    const alert = makeAlert({ message: "Test alert message content" });
    render(<AlertCard alert={alert} onAcknowledge={onAck} />);
    expect(screen.getByText("Test alert message content")).toBeInTheDocument();
  });

  it("shows alert type badge", () => {
    const alert = makeAlert({ type: "ANOMALY_ALERT" });
    render(<AlertCard alert={alert} onAcknowledge={onAck} />);
    expect(screen.getByText("ANOMALY")).toBeInTheDocument();
  });

  it("shows domain badge when domain is provided", () => {
    const alert = makeAlert({ domain: "Defense" });
    render(<AlertCard alert={alert} onAcknowledge={onAck} />);
    expect(screen.getByText(/Defense/)).toBeInTheDocument();
  });

  it("shows acknowledge button for unacknowledged alerts", () => {
    const alert = makeAlert({ acknowledged: false });
    render(<AlertCard alert={alert} onAcknowledge={onAck} />);
    expect(screen.getByTestId("ack-btn-alert-001")).toBeInTheDocument();
    expect(screen.getByText("Acknowledge")).toBeInTheDocument();
  });

  it("calls onAcknowledge when acknowledge button is clicked", () => {
    const alert = makeAlert({ id: "a-click" });
    render(<AlertCard alert={alert} onAcknowledge={onAck} />);
    fireEvent.click(screen.getByTestId("ack-btn-a-click"));
    expect(onAck).toHaveBeenCalledWith("a-click");
  });

  it("shows 'Acknowledged' label for acknowledged alerts", () => {
    const alert = makeAlert({ acknowledged: true });
    render(<AlertCard alert={alert} onAcknowledge={onAck} />);
    expect(screen.getByTestId("acked-alert-001")).toBeInTheDocument();
    expect(screen.getByText("Acknowledged")).toBeInTheDocument();
    expect(screen.queryByText("Acknowledge")).not.toBeInTheDocument();
  });

  it("has reduced opacity for acknowledged alerts", () => {
    const alert = makeAlert({ acknowledged: true });
    render(<AlertCard alert={alert} onAcknowledge={onAck} />);
    const card = screen.getByTestId("alert-card-alert-001");
    expect(card.className).toContain("opacity-60");
  });

  it("shows cluster count when provided", () => {
    const alert = makeAlert();
    render(<AlertCard alert={alert} clusterCount={5} onAcknowledge={onAck} />);
    expect(screen.getByText("+4 similar")).toBeInTheDocument();
  });

  it("does not show cluster count when count is 1", () => {
    const alert = makeAlert();
    render(<AlertCard alert={alert} clusterCount={1} onAcknowledge={onAck} />);
    expect(screen.queryByText(/similar/)).not.toBeInTheDocument();
  });

  it("has aria-label with priority and message", () => {
    const alert = makeAlert({ priority: "WARNING", message: "Test warning" });
    render(<AlertCard alert={alert} onAcknowledge={onAck} />);
    expect(screen.getByLabelText("WARNING alert: Test warning")).toBeInTheDocument();
  });

  it("shows relative time", () => {
    // Alert created now should show "Just now"
    const alert = makeAlert({ createdAt: new Date().toISOString() });
    render(<AlertCard alert={alert} onAcknowledge={onAck} />);
    expect(screen.getByText("Just now")).toBeInTheDocument();
  });
});

// ─────────────────────────────────────────
// AlertPanel tests
// ─────────────────────────────────────────

describe("AlertPanel", () => {
  const onAck = vi.fn();

  beforeEach(() => {
    onAck.mockClear();
  });

  it("renders the alert panel", () => {
    render(<AlertPanel alerts={mockAlerts} onAcknowledge={onAck} />);
    expect(screen.getByTestId("alert-panel")).toBeInTheDocument();
  });

  it("shows unread count", () => {
    render(<AlertPanel alerts={mockAlerts} onAcknowledge={onAck} />);
    expect(screen.getByTestId("unread-count")).toHaveTextContent("5 unread");
  });

  it("renders alert cards", () => {
    render(<AlertPanel alerts={mockAlerts} onAcknowledge={onAck} enableClustering={false} />);
    expect(screen.getByTestId("alert-card-a001")).toBeInTheDocument();
    expect(screen.getByTestId("alert-card-a002")).toBeInTheDocument();
  });

  it("shows filter panel when toggle is clicked", () => {
    render(<AlertPanel alerts={mockAlerts} onAcknowledge={onAck} />);
    expect(screen.queryByTestId("filter-panel")).not.toBeInTheDocument();
    fireEvent.click(screen.getByTestId("toggle-filters"));
    expect(screen.getByTestId("filter-panel")).toBeInTheDocument();
  });

  it("filters by alert type", () => {
    render(<AlertPanel alerts={mockAlerts} onAcknowledge={onAck} enableClustering={false} />);
    // Open filters
    fireEvent.click(screen.getByTestId("toggle-filters"));
    // Filter to ENTITY_ALERT only
    fireEvent.click(screen.getByTestId("filter-type-ENTITY_ALERT"));
    // Only a003 is ENTITY_ALERT
    expect(screen.getByTestId("alert-card-a003")).toBeInTheDocument();
    expect(screen.queryByTestId("alert-card-a001")).not.toBeInTheDocument();
    expect(screen.queryByTestId("alert-card-a002")).not.toBeInTheDocument();
  });

  it("filters by priority", () => {
    render(<AlertPanel alerts={mockAlerts} onAcknowledge={onAck} enableClustering={false} />);
    fireEvent.click(screen.getByTestId("toggle-filters"));
    // Filter to WARNING only
    fireEvent.click(screen.getByTestId("filter-priority-WARNING"));
    // a002 and a004 are WARNING
    expect(screen.getByTestId("alert-card-a002")).toBeInTheDocument();
    expect(screen.getByTestId("alert-card-a004")).toBeInTheDocument();
    expect(screen.queryByTestId("alert-card-a001")).not.toBeInTheDocument();
    expect(screen.queryByTestId("alert-card-a005")).not.toBeInTheDocument();
  });

  it("hides acknowledged alerts by default", () => {
    const alertsWithAcked = [
      ...mockAlerts.slice(0, 3),
      makeAlert({ id: "a-ack", acknowledged: true, message: "Acknowledged one" }),
    ];
    render(<AlertPanel alerts={alertsWithAcked} onAcknowledge={onAck} enableClustering={false} />);
    expect(screen.queryByTestId("alert-card-a-ack")).not.toBeInTheDocument();
  });

  it("shows acknowledged alerts when toggle is activated", () => {
    const alertsWithAcked = [
      makeAlert({ id: "a-ack", acknowledged: true, message: "Acknowledged one" }),
    ];
    render(<AlertPanel alerts={alertsWithAcked} onAcknowledge={onAck} enableClustering={false} />);
    // Initially hidden
    expect(screen.queryByTestId("alert-card-a-ack")).not.toBeInTheDocument();
    // Open filters and toggle acknowledged visibility
    fireEvent.click(screen.getByTestId("toggle-filters"));
    fireEvent.click(screen.getByTestId("toggle-acknowledged"));
    expect(screen.getByTestId("alert-card-a-ack")).toBeInTheDocument();
  });

  it("shows empty state when no alerts match filters", () => {
    render(<AlertPanel alerts={[]} onAcknowledge={onAck} />);
    expect(screen.getByTestId("no-alerts")).toBeInTheDocument();
    expect(screen.getByText(/no alerts match/i)).toBeInTheDocument();
  });

  it("clusters related alerts — 50 same-type+domain alerts → ≤3 groups", () => {
    // Create 50 defense anomaly alerts (same type + domain → should cluster to 1 group)
    const manyAlerts: TatvaAlert[] = Array.from({ length: 50 }, (_, i) =>
      makeAlert({
        id: `bulk-${i}`,
        type: "ANOMALY_ALERT",
        priority: "WARNING",
        domain: "Defense",
        message: `Alert ${i}`,
      })
    );
    render(<AlertPanel alerts={manyAlerts} onAcknowledge={onAck} enableClustering={true} />);
    // All 50 are same type+domain → 1 cluster group
    const alertList = screen.getByTestId("alert-list");
    const cards = alertList.querySelectorAll("[data-testid^='alert-card-']");
    // Should be clustered to 1 group (all same type+domain)
    expect(cards.length).toBe(1);
    // And it should show "+49 similar"
    expect(screen.getByText("+49 similar")).toBeInTheDocument();
  });

  it("clusters mixed alerts into correct number of groups", () => {
    // 3 different type+domain combos → 3 groups
    const mixedAlerts: TatvaAlert[] = [
      makeAlert({ id: "m1", type: "ANOMALY_ALERT", domain: "Defense" }),
      makeAlert({ id: "m2", type: "ANOMALY_ALERT", domain: "Defense" }),
      makeAlert({ id: "m3", type: "ENTITY_ALERT", domain: "Economics" }),
      makeAlert({ id: "m4", type: "TREND_ALERT", domain: "Technology" }),
      makeAlert({ id: "m5", type: "TREND_ALERT", domain: "Technology" }),
    ];
    render(<AlertPanel alerts={mixedAlerts} onAcknowledge={onAck} enableClustering={true} />);
    expect(screen.getByText("3 groups shown")).toBeInTheDocument();
  });

  it("shows all alerts individually when clustering is disabled", () => {
    render(<AlertPanel alerts={mockAlerts} onAcknowledge={onAck} enableClustering={false} />);
    const alertList = screen.getByTestId("alert-list");
    const cards = alertList.querySelectorAll("[data-testid^='alert-card-']");
    expect(cards.length).toBe(5);
  });

  it("shows count of filtered alerts", () => {
    render(<AlertPanel alerts={mockAlerts} onAcknowledge={onAck} />);
    expect(screen.getByText(/5 alerts matching/)).toBeInTheDocument();
  });

  it("updates filtered count when filter changes", () => {
    render(<AlertPanel alerts={mockAlerts} onAcknowledge={onAck} enableClustering={false} />);
    fireEvent.click(screen.getByTestId("toggle-filters"));
    fireEvent.click(screen.getByTestId("filter-priority-INFO"));
    // Only a003 is INFO
    expect(screen.getByText(/1 alerts matching/)).toBeInTheDocument();
  });
});

// ─────────────────────────────────────────
// AlertsPage integration tests
// ─────────────────────────────────────────

const mockProvider = {
  getEntities: vi.fn(),
  getEntityById: vi.fn(),
  searchEntities: vi.fn(),
  getNeighborhood: vi.fn(),
  findPath: vi.fn(),
  getDomainStats: vi.fn(),
  getAlerts: vi.fn(),
  askTatva: vi.fn(),
  getHealthStatus: vi.fn(),
  getWhatsNew: vi.fn(),
};

vi.mock("@/providers/DataContext", () => ({
  useDataContext: () => ({
    provider: mockProvider,
    mode: "mock" as const,
  }),
}));

import AlertsPage from "@/app/alerts/page";

describe("AlertsPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockProvider.getAlerts.mockResolvedValue(mockAlerts);
  });

  it("renders the page heading", async () => {
    render(<AlertsPage />);
    expect(screen.getByText(/alert center/i)).toBeInTheDocument();
  });

  it("loads alerts from provider", async () => {
    render(<AlertsPage />);
    await waitFor(() => {
      expect(mockProvider.getAlerts).toHaveBeenCalledTimes(1);
    });
  });

  it("renders alert badge with unread count", async () => {
    render(<AlertsPage />);
    await waitFor(() => {
      expect(screen.getByTestId("alert-badge")).toBeInTheDocument();
    });
  });

  it("renders alert panel after loading", async () => {
    render(<AlertsPage />);
    await waitFor(() => {
      expect(screen.getByTestId("alert-panel")).toBeInTheDocument();
    });
  });

  it("acknowledging an alert removes the acknowledge button", async () => {
    render(<AlertsPage />);
    await waitFor(() => {
      expect(screen.getByTestId("alert-panel")).toBeInTheDocument();
    });
    // Find and click acknowledge on first visible card
    // The panel uses clustering, but we can check that ack-btn exists
    const ackButtons = screen.getAllByText("Acknowledge");
    expect(ackButtons.length).toBeGreaterThan(0);
    fireEvent.click(ackButtons[0]);
    // After acknowledging, one fewer acknowledge button
    await waitFor(() => {
      const remaining = screen.getAllByText("Acknowledge");
      expect(remaining.length).toBeLessThan(ackButtons.length);
    });
  });

  it("shows subtitle text", () => {
    render(<AlertsPage />);
    expect(screen.getByText(/real-time intelligence alerts/i)).toBeInTheDocument();
  });

  it("handles provider failure gracefully", async () => {
    mockProvider.getAlerts.mockRejectedValue(new Error("Network error"));
    render(<AlertsPage />);
    await waitFor(() => {
      expect(screen.getByText(/alert center/i)).toBeInTheDocument();
    });
  });
});
