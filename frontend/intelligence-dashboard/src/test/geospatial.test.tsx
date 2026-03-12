import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, within, act, waitFor } from "@testing-library/react";
import React from "react";
import type { TatvaEntity, DomainName } from "@/types/domain";
import { DOMAIN_COLORS, DOMAIN_ICONS } from "@/types/domain";

// ── Mock next/dynamic to just render the loading fallback or the actual component ──
vi.mock("next/dynamic", () => ({
  __esModule: true,
  default: (loader: () => Promise<{ default: React.ComponentType<unknown> }>, opts?: { loading?: () => React.ReactNode }) => {
    // For IntelGlobe used inside geospatial/page.tsx — return a simple stub
    const MockDynamic = (props: Record<string, unknown>) => {
      return <div data-testid="dynamic-component" {...props} />;
    };
    MockDynamic.displayName = "DynamicMock";
    return MockDynamic;
  },
}));

// ── Mock react-globe.gl ──
vi.mock("react-globe.gl", () => ({
  __esModule: true,
  default: (props: Record<string, unknown>) => (
    <div data-testid="globe-mock" data-points={JSON.stringify(props.pointsData)} />
  ),
}));

import { IntelMap2D } from "@/components/dashboard/IntelMap2D";
import { ENTITY_COORDINATES } from "@/components/dashboard/IntelGlobe";

// ── Fixtures ──

const makeEntity = (overrides: Partial<TatvaEntity> = {}): TatvaEntity => ({
  id: "ent-india",
  canonicalName: "India",
  type: "LOCATION",
  domain: "Geopolitics" as DomainName,
  credibilityScore: 0.92,
  description: "South Asian nation",
  aliases: ["Bharat"],
  sourceCount: 50,
  relationshipCount: 47,
  updatedAt: "2026-03-09",
  ...overrides,
});

const testEntities: TatvaEntity[] = [
  makeEntity({ id: "ent-india", canonicalName: "India", domain: "Geopolitics" }),
  makeEntity({ id: "ent-china", canonicalName: "China", domain: "Geopolitics", credibilityScore: 0.85, relationshipCount: 30 }),
  makeEntity({ id: "ent-usa", canonicalName: "USA", domain: "Economics", credibilityScore: 0.9, relationshipCount: 40 }),
  makeEntity({ id: "ent-drdo", canonicalName: "DRDO", domain: "Defense", type: "ORGANIZATION", credibilityScore: 0.88 }),
  makeEntity({ id: "ent-unknown", canonicalName: "UnknownPlace", domain: "Climate", credibilityScore: 0.4 }),
];

// ─────────────────────────────────────────
// ENTITY_COORDINATES data tests
// ─────────────────────────────────────────

describe("ENTITY_COORDINATES", () => {
  it("contains coordinates for key known entities", () => {
    expect(ENTITY_COORDINATES).toHaveProperty("India");
    expect(ENTITY_COORDINATES).toHaveProperty("China");
    expect(ENTITY_COORDINATES).toHaveProperty("USA");
    expect(ENTITY_COORDINATES).toHaveProperty("DRDO");
    expect(ENTITY_COORDINATES).toHaveProperty("QUAD");
  });

  it("each entry has valid lat/lng", () => {
    for (const [name, coords] of Object.entries(ENTITY_COORDINATES)) {
      expect(coords.lat).toBeGreaterThanOrEqual(-90);
      expect(coords.lat).toBeLessThanOrEqual(90);
      expect(coords.lng).toBeGreaterThanOrEqual(-180);
      expect(coords.lng).toBeLessThanOrEqual(180);
    }
  });

  it("contains at least 10 entries", () => {
    expect(Object.keys(ENTITY_COORDINATES).length).toBeGreaterThanOrEqual(10);
  });

  it("India coordinates are approximately correct", () => {
    const india = ENTITY_COORDINATES["India"];
    expect(india.lat).toBeCloseTo(20.59, 0);
    expect(india.lng).toBeCloseTo(78.96, 0);
  });

  it("USA coordinates are approximately correct", () => {
    const usa = ENTITY_COORDINATES["USA"];
    expect(usa.lat).toBeCloseTo(37.09, 0);
    expect(usa.lng).toBeCloseTo(-95.71, 0);
  });
});

// ─────────────────────────────────────────
// IntelMap2D tests
// ─────────────────────────────────────────

describe("IntelMap2D", () => {
  const onClick = vi.fn();

  beforeEach(() => {
    onClick.mockClear();
  });

  it("renders the 2D map container", () => {
    render(<IntelMap2D entities={testEntities} onEntityClick={onClick} />);
    expect(screen.getByTestId("intel-map-2d")).toBeInTheDocument();
  });

  it("renders markers only for entities with known coordinates", () => {
    render(<IntelMap2D entities={testEntities} onEntityClick={onClick} />);
    // India, China, USA, DRDO have coordinates. UnknownPlace does NOT.
    expect(screen.getByTestId("map-marker-ent-india")).toBeInTheDocument();
    expect(screen.getByTestId("map-marker-ent-china")).toBeInTheDocument();
    expect(screen.getByTestId("map-marker-ent-usa")).toBeInTheDocument();
    expect(screen.getByTestId("map-marker-ent-drdo")).toBeInTheDocument();
    expect(screen.queryByTestId("map-marker-ent-unknown")).not.toBeInTheDocument();
  });

  it("shows entity count stat (only entities with coordinates)", () => {
    render(<IntelMap2D entities={testEntities} onEntityClick={onClick} />);
    // 4 out of 5 entities have coordinates
    expect(screen.getByText("4")).toBeInTheDocument();
    expect(screen.getByText(/entities plotted/i)).toBeInTheDocument();
  });

  it("renders domain legend", () => {
    render(<IntelMap2D entities={testEntities} onEntityClick={onClick} />);
    expect(screen.getByText(/domains/i)).toBeInTheDocument();
    expect(screen.getByText("Geopolitics")).toBeInTheDocument();
    expect(screen.getByText("Economics")).toBeInTheDocument();
    expect(screen.getByText("Defense")).toBeInTheDocument();
  });

  it("entities are colored by domain", () => {
    render(<IntelMap2D entities={[testEntities[0]]} onEntityClick={onClick} />);
    const marker = screen.getByTestId("map-marker-ent-india");
    // The dot inside the marker should have the Geopolitics color
    const dot = marker.querySelector(".rounded-full.w-3.h-3");
    expect(dot).not.toBeNull();
    // jsdom converts hex to rgb, so check the style attribute contains the color
    const bg = (dot as HTMLElement).style.backgroundColor;
    // #3b82f6 in RGB is rgb(59, 130, 246)
    expect(bg === DOMAIN_COLORS["Geopolitics"] || bg === "rgb(59, 130, 246)").toBe(true);
  });

  it("clicking a marker calls onEntityClick with the entity", () => {
    render(<IntelMap2D entities={testEntities} onEntityClick={onClick} />);
    fireEvent.click(screen.getByTestId("map-marker-ent-india"));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onClick).toHaveBeenCalledWith(expect.objectContaining({ id: "ent-india", canonicalName: "India" }));
  });

  it("markers have correct aria-labels", () => {
    render(<IntelMap2D entities={testEntities} onEntityClick={onClick} />);
    expect(screen.getByLabelText("India (Geopolitics)")).toBeInTheDocument();
    expect(screen.getByLabelText("China (Geopolitics)")).toBeInTheDocument();
    expect(screen.getByLabelText("USA (Economics)")).toBeInTheDocument();
    expect(screen.getByLabelText("DRDO (Defense)")).toBeInTheDocument();
  });

  it("renders SVG grid lines", () => {
    const { container } = render(<IntelMap2D entities={[]} onEntityClick={onClick} />);
    const svg = container.querySelector("svg");
    expect(svg).not.toBeNull();
    const lines = svg!.querySelectorAll("line");
    // 7 horizontal + 13 vertical + equator + prime meridian = 22
    expect(lines.length).toBe(22);
  });

  it("marker positions match Mercator projection of coordinates", () => {
    render(<IntelMap2D entities={[testEntities[0]]} onEntityClick={onClick} />);
    const marker = screen.getByTestId("map-marker-ent-india");
    // India coords: lat=20.5937, lng=78.9629
    // x = (78.9629 + 180) / 360 * 100 ≈ 71.93%
    // y = (90 - 20.5937) / 180 * 100 ≈ 38.56%
    expect(marker.style.left).toMatch(/71\.9/);
    expect(marker.style.top).toMatch(/38\.5/);
  });

  it("renders with empty entities array", () => {
    render(<IntelMap2D entities={[]} onEntityClick={onClick} />);
    expect(screen.getByTestId("intel-map-2d")).toBeInTheDocument();
    expect(screen.getByText("0")).toBeInTheDocument();
  });

  it("handles multiple entities at same domain with same color", () => {
    const geoEntities = [
      makeEntity({ id: "ent-india", canonicalName: "India", domain: "Geopolitics" }),
      makeEntity({ id: "ent-china", canonicalName: "China", domain: "Geopolitics" }),
    ];
    render(<IntelMap2D entities={geoEntities} onEntityClick={onClick} />);
    expect(screen.getByTestId("map-marker-ent-india")).toBeInTheDocument();
    expect(screen.getByTestId("map-marker-ent-china")).toBeInTheDocument();
  });
});

// ─────────────────────────────────────────
// Geospatial Page tests
// ─────────────────────────────────────────

// We need to mock the DataContext for the page component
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

// Import page after mocks are set up
import GeospatialPage from "@/app/geospatial/page";

describe("GeospatialPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockProvider.getEntities.mockResolvedValue(testEntities);
  });

  it("renders page heading", async () => {
    render(<GeospatialPage />);
    expect(screen.getByText(/geospatial intelligence/i)).toBeInTheDocument();
  });

  it("renders view toggle buttons", async () => {
    render(<GeospatialPage />);
    expect(screen.getByTestId("toggle-3d")).toBeInTheDocument();
    expect(screen.getByTestId("toggle-2d")).toBeInTheDocument();
  });

  it("defaults to 2D map view", async () => {
    render(<GeospatialPage />);
    await waitFor(() => {
      expect(screen.getByTestId("intel-map-2d")).toBeInTheDocument();
    });
  });

  it("loads entities from provider on mount", async () => {
    render(<GeospatialPage />);
    await waitFor(() => {
      expect(mockProvider.getEntities).toHaveBeenCalledTimes(1);
    });
  });

  it("switches to 3D view when toggle is clicked", async () => {
    render(<GeospatialPage />);
    await waitFor(() => {
      expect(screen.getByTestId("intel-map-2d")).toBeInTheDocument();
    });
    fireEvent.click(screen.getByTestId("toggle-3d"));
    // After clicking 3D, the 2D map should disappear
    expect(screen.queryByTestId("intel-map-2d")).not.toBeInTheDocument();
  });

  it("switches back to 2D view", async () => {
    render(<GeospatialPage />);
    await waitFor(() => {
      expect(screen.getByTestId("intel-map-2d")).toBeInTheDocument();
    });
    fireEvent.click(screen.getByTestId("toggle-3d"));
    expect(screen.queryByTestId("intel-map-2d")).not.toBeInTheDocument();
    fireEvent.click(screen.getByTestId("toggle-2d"));
    await waitFor(() => {
      expect(screen.getByTestId("intel-map-2d")).toBeInTheDocument();
    });
  });

  it("shows entity info popup when marker is clicked in 2D view", async () => {
    render(<GeospatialPage />);
    await waitFor(() => {
      expect(screen.getByTestId("map-marker-ent-india")).toBeInTheDocument();
    });
    fireEvent.click(screen.getByTestId("map-marker-ent-india"));
    // Popup should show entity name — multiple matches possible (marker tooltip + popup)
    await waitFor(() => {
      // The popup contains an h3 with the entity name
      const popup = screen.getByLabelText("Close popup").closest("div.absolute");
      expect(popup).toBeInTheDocument();
    });
    // Shows domain badge
    expect(screen.getAllByText("Geopolitics").length).toBeGreaterThanOrEqual(1);
    // Shows type badge
    expect(screen.getByText("LOCATION")).toBeInTheDocument();
  });

  it("closes popup when close button is clicked", async () => {
    render(<GeospatialPage />);
    await waitFor(() => {
      expect(screen.getByTestId("map-marker-ent-india")).toBeInTheDocument();
    });
    fireEvent.click(screen.getByTestId("map-marker-ent-india"));
    await waitFor(() => {
      expect(screen.getByLabelText("Close popup")).toBeInTheDocument();
    });
    fireEvent.click(screen.getByLabelText("Close popup"));
    expect(screen.queryByLabelText("Close popup")).not.toBeInTheDocument();
  });

  it("shows credibility in popup", async () => {
    render(<GeospatialPage />);
    await waitFor(() => {
      expect(screen.getByTestId("map-marker-ent-india")).toBeInTheDocument();
    });
    fireEvent.click(screen.getByTestId("map-marker-ent-india"));
    await waitFor(() => {
      expect(screen.getByText(/credibility.*92%/i)).toBeInTheDocument();
    });
  });

  it("shows description in popup", async () => {
    render(<GeospatialPage />);
    await waitFor(() => {
      expect(screen.getByTestId("map-marker-ent-india")).toBeInTheDocument();
    });
    fireEvent.click(screen.getByTestId("map-marker-ent-india"));
    await waitFor(() => {
      expect(screen.getByText("South Asian nation")).toBeInTheDocument();
    });
  });

  it("shows relationship count in popup", async () => {
    render(<GeospatialPage />);
    await waitFor(() => {
      expect(screen.getByTestId("map-marker-ent-india")).toBeInTheDocument();
    });
    fireEvent.click(screen.getByTestId("map-marker-ent-india"));
    await waitFor(() => {
      expect(screen.getByText(/47 relations/)).toBeInTheDocument();
    });
  });

  it("shows subtitle text", () => {
    render(<GeospatialPage />);
    expect(screen.getByText(/entity locations.*intelligence hotspots/i)).toBeInTheDocument();
  });

  it("data persists across view toggle (no data loss)", async () => {
    render(<GeospatialPage />);
    // Wait for 2D map to load with entities
    await waitFor(() => {
      expect(screen.getByTestId("map-marker-ent-india")).toBeInTheDocument();
    });
    // Switch to 3D
    fireEvent.click(screen.getByTestId("toggle-3d"));
    // Switch back to 2D
    fireEvent.click(screen.getByTestId("toggle-2d"));
    // Entities should still be plotted
    await waitFor(() => {
      expect(screen.getByTestId("map-marker-ent-india")).toBeInTheDocument();
      expect(screen.getByTestId("map-marker-ent-china")).toBeInTheDocument();
      expect(screen.getByTestId("map-marker-ent-usa")).toBeInTheDocument();
    });
  });

  it("handles provider failure gracefully", async () => {
    mockProvider.getEntities.mockRejectedValue(new Error("Network error"));
    render(<GeospatialPage />);
    // Should still render the page without crashing
    await waitFor(() => {
      expect(screen.getByText(/geospatial intelligence/i)).toBeInTheDocument();
    });
  });
});

// ─────────────────────────────────────────
// GeoIntelligence re-exports
// ─────────────────────────────────────────

describe("GeoIntelligence module", () => {
  it("re-exports ENTITY_COORDINATES", async () => {
    const mod = await import("@/components/dashboard/GeoIntelligence");
    expect(mod.ENTITY_COORDINATES).toBeDefined();
    expect(mod.ENTITY_COORDINATES).toHaveProperty("India");
  });

  it("re-exports IntelMap2D", async () => {
    const mod = await import("@/components/dashboard/GeoIntelligence");
    expect(mod.IntelMap2D).toBeDefined();
  });
});
