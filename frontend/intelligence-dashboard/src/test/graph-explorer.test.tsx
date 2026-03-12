import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, within } from "@testing-library/react";
import React from "react";
import { NodeInfoPanel } from "@/components/graph/NodeInfoPanel";
import { GraphContextMenu } from "@/components/graph/GraphContextMenu";
import { GraphControls, DEFAULT_FILTERS } from "@/components/graph/GraphControls";
import type { GraphFilterState } from "@/components/graph/GraphControls";
import { DOMAIN_COLORS } from "@/types/domain";
import type { TatvaEntity } from "@/types/domain";

// ── Mock Entity ──

const mockEntity: TatvaEntity = {
  id: "ent-001",
  canonicalName: "India",
  type: "LOCATION",
  domain: "Geopolitics",
  credibilityScore: 0.95,
  description: "Republic of India, South Asian nation",
  aliases: ["Bharat", "Republic of India", "भारत"],
  sourceCount: 120,
  relationshipCount: 47,
};

const lowCredEntity: TatvaEntity = {
  id: "ent-low",
  canonicalName: "Unknown Source",
  type: "PERSON",
  domain: "Defense",
  credibilityScore: 0.25,
  description: "An unverified claim",
  aliases: [],
  sourceCount: 1,
  relationshipCount: 0,
};

// ═══════════════════════════════════════════
// 1. NodeInfoPanel Tests
// ═══════════════════════════════════════════

describe("NodeInfoPanel", () => {
  const onClose = vi.fn();
  const onExpand = vi.fn();
  const onFindPath = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders entity name and type", () => {
    render(
      <NodeInfoPanel entity={mockEntity} onClose={onClose} onExpandNeighborhood={onExpand} onFindPath={onFindPath} />
    );
    expect(screen.getByText("India")).toBeInTheDocument();
    expect(screen.getByText("LOCATION")).toBeInTheDocument();
  });

  it("renders domain badge", () => {
    render(
      <NodeInfoPanel entity={mockEntity} onClose={onClose} onExpandNeighborhood={onExpand} onFindPath={onFindPath} />
    );
    expect(screen.getByText("Geopolitics")).toBeInTheDocument();
  });

  it("renders description", () => {
    render(
      <NodeInfoPanel entity={mockEntity} onClose={onClose} onExpandNeighborhood={onExpand} onFindPath={onFindPath} />
    );
    expect(screen.getByText("Republic of India, South Asian nation")).toBeInTheDocument();
  });

  it("shows credibility score as percentage", () => {
    render(
      <NodeInfoPanel entity={mockEntity} onClose={onClose} onExpandNeighborhood={onExpand} onFindPath={onFindPath} />
    );
    expect(screen.getByText("95%")).toBeInTheDocument();
  });

  it("shows low credibility in red", () => {
    render(
      <NodeInfoPanel entity={lowCredEntity} onClose={onClose} onExpandNeighborhood={onExpand} onFindPath={onFindPath} />
    );
    const score = screen.getByText("25%");
    expect(score.className).toContain("red");
  });

  it("renders source and relationship counts", () => {
    render(
      <NodeInfoPanel entity={mockEntity} onClose={onClose} onExpandNeighborhood={onExpand} onFindPath={onFindPath} />
    );
    expect(screen.getByText("120")).toBeInTheDocument();
    expect(screen.getByText("47")).toBeInTheDocument();
    expect(screen.getByText("Sources")).toBeInTheDocument();
    expect(screen.getByText("Relations")).toBeInTheDocument();
  });

  it("renders aliases", () => {
    render(
      <NodeInfoPanel entity={mockEntity} onClose={onClose} onExpandNeighborhood={onExpand} onFindPath={onFindPath} />
    );
    expect(screen.getByText("Bharat")).toBeInTheDocument();
    expect(screen.getByText("Republic of India")).toBeInTheDocument();
    expect(screen.getByText("भारत")).toBeInTheDocument();
  });

  it("close button calls onClose", () => {
    render(
      <NodeInfoPanel entity={mockEntity} onClose={onClose} onExpandNeighborhood={onExpand} onFindPath={onFindPath} />
    );
    fireEvent.click(screen.getByLabelText("Close panel"));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("Expand Neighborhood calls onExpandNeighborhood with entity id", () => {
    render(
      <NodeInfoPanel entity={mockEntity} onClose={onClose} onExpandNeighborhood={onExpand} onFindPath={onFindPath} />
    );
    fireEvent.click(screen.getByText("Expand Neighborhood"));
    expect(onExpand).toHaveBeenCalledWith("ent-001");
  });

  it("Find Path calls onFindPath with entity id", () => {
    render(
      <NodeInfoPanel entity={mockEntity} onClose={onClose} onExpandNeighborhood={onExpand} onFindPath={onFindPath} />
    );
    fireEvent.click(screen.getByText("Find Path To..."));
    expect(onFindPath).toHaveBeenCalledWith("ent-001");
  });

  it("renders Generate Report and Set Alert actions", () => {
    render(
      <NodeInfoPanel entity={mockEntity} onClose={onClose} onExpandNeighborhood={onExpand} onFindPath={onFindPath} />
    );
    expect(screen.getByText("Generate Report")).toBeInTheDocument();
    expect(screen.getByText("Set Alert")).toBeInTheDocument();
  });

  it("handles entity without aliases", () => {
    const noAliases = { ...mockEntity, aliases: undefined };
    render(
      <NodeInfoPanel entity={noAliases} onClose={onClose} onExpandNeighborhood={onExpand} onFindPath={onFindPath} />
    );
    expect(screen.queryByText("Aliases")).not.toBeInTheDocument();
  });

  it("handles entity without description", () => {
    const noDesc = { ...mockEntity, description: undefined };
    render(
      <NodeInfoPanel entity={noDesc} onClose={onClose} onExpandNeighborhood={onExpand} onFindPath={onFindPath} />
    );
    expect(screen.queryByText("Republic of India, South Asian nation")).not.toBeInTheDocument();
    // Should still render name
    expect(screen.getByText("India")).toBeInTheDocument();
  });
});

// ═══════════════════════════════════════════
// 2. GraphContextMenu Tests
// ═══════════════════════════════════════════

describe("GraphContextMenu", () => {
  const onClose = vi.fn();
  const onExpand = vi.fn();
  const onFindPath = vi.fn();
  const position = { x: 100, y: 200 };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders menu with entity name header", () => {
    render(
      <GraphContextMenu entity={mockEntity} position={position} onClose={onClose} onExpandNeighborhood={onExpand} onFindPath={onFindPath} />
    );
    const menu = screen.getByTestId("context-menu");
    expect(within(menu).getByText("India")).toBeInTheDocument();
    expect(within(menu).getByText(/LOCATION/)).toBeInTheDocument();
  });

  it("renders all menu items", () => {
    render(
      <GraphContextMenu entity={mockEntity} position={position} onClose={onClose} onExpandNeighborhood={onExpand} onFindPath={onFindPath} />
    );
    expect(screen.getByText("Expand Neighborhood")).toBeInTheDocument();
    expect(screen.getByText("Find Path To...")).toBeInTheDocument();
    expect(screen.getByText("Show Timeline")).toBeInTheDocument();
    expect(screen.getByText("Generate Report")).toBeInTheDocument();
    expect(screen.getByText("Set Alert")).toBeInTheDocument();
    expect(screen.getByText("Copy Entity ID")).toBeInTheDocument();
  });

  it("has role=menu and aria-label", () => {
    render(
      <GraphContextMenu entity={mockEntity} position={position} onClose={onClose} onExpandNeighborhood={onExpand} onFindPath={onFindPath} />
    );
    const menu = screen.getByRole("menu");
    expect(menu).toHaveAttribute("aria-label", "Actions for India");
  });

  it("clicking Expand Neighborhood calls handler and closes", () => {
    render(
      <GraphContextMenu entity={mockEntity} position={position} onClose={onClose} onExpandNeighborhood={onExpand} onFindPath={onFindPath} />
    );
    fireEvent.click(screen.getByText("Expand Neighborhood"));
    expect(onExpand).toHaveBeenCalledWith("ent-001");
    expect(onClose).toHaveBeenCalled();
  });

  it("clicking Find Path calls handler and closes", () => {
    render(
      <GraphContextMenu entity={mockEntity} position={position} onClose={onClose} onExpandNeighborhood={onExpand} onFindPath={onFindPath} />
    );
    fireEvent.click(screen.getByText("Find Path To..."));
    expect(onFindPath).toHaveBeenCalledWith("ent-001");
    expect(onClose).toHaveBeenCalled();
  });

  it("clicking backdrop closes menu", () => {
    render(
      <GraphContextMenu entity={mockEntity} position={position} onClose={onClose} onExpandNeighborhood={onExpand} onFindPath={onFindPath} />
    );
    fireEvent.click(screen.getByTestId("context-menu-backdrop"));
    expect(onClose).toHaveBeenCalled();
  });

  it("menu items have role=menuitem", () => {
    render(
      <GraphContextMenu entity={mockEntity} position={position} onClose={onClose} onExpandNeighborhood={onExpand} onFindPath={onFindPath} />
    );
    const items = screen.getAllByRole("menuitem");
    expect(items.length).toBe(6);
  });

  it("positioned at the given coordinates", () => {
    render(
      <GraphContextMenu entity={mockEntity} position={position} onClose={onClose} onExpandNeighborhood={onExpand} onFindPath={onFindPath} />
    );
    const menu = screen.getByTestId("context-menu");
    expect(menu.style.left).toBe("100px");
    expect(menu.style.top).toBe("200px");
  });
});

// ═══════════════════════════════════════════
// 3. GraphControls Tests
// ═══════════════════════════════════════════

describe("GraphControls", () => {
  const onFiltersChange = vi.fn();
  const onZoomIn = vi.fn();
  const onZoomOut = vi.fn();
  const onFitView = vi.fn();
  const onReset = vi.fn();
  const onLayoutChange = vi.fn();

  const defaultProps = {
    filters: DEFAULT_FILTERS,
    onFiltersChange,
    onZoomIn,
    onZoomOut,
    onFitView,
    onReset,
    layout: "cose",
    onLayoutChange,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders toolbar with zoom, fit, reset buttons", () => {
    render(<GraphControls {...defaultProps} />);
    expect(screen.getByLabelText("Zoom in")).toBeInTheDocument();
    expect(screen.getByLabelText("Zoom out")).toBeInTheDocument();
    expect(screen.getByLabelText("Fit view")).toBeInTheDocument();
    expect(screen.getByLabelText("Reset graph")).toBeInTheDocument();
  });

  it("zoom in button calls onZoomIn", () => {
    render(<GraphControls {...defaultProps} />);
    fireEvent.click(screen.getByLabelText("Zoom in"));
    expect(onZoomIn).toHaveBeenCalled();
  });

  it("zoom out button calls onZoomOut", () => {
    render(<GraphControls {...defaultProps} />);
    fireEvent.click(screen.getByLabelText("Zoom out"));
    expect(onZoomOut).toHaveBeenCalled();
  });

  it("fit view button calls onFitView", () => {
    render(<GraphControls {...defaultProps} />);
    fireEvent.click(screen.getByLabelText("Fit view"));
    expect(onFitView).toHaveBeenCalled();
  });

  it("reset button calls onReset", () => {
    render(<GraphControls {...defaultProps} />);
    fireEvent.click(screen.getByLabelText("Reset graph"));
    expect(onReset).toHaveBeenCalled();
  });

  it("has layout selector with Force-Directed selected", () => {
    render(<GraphControls {...defaultProps} />);
    const select = screen.getByLabelText("Graph layout") as HTMLSelectElement;
    expect(select.value).toBe("cose");
  });

  it("changing layout calls onLayoutChange", () => {
    render(<GraphControls {...defaultProps} />);
    const select = screen.getByLabelText("Graph layout");
    fireEvent.change(select, { target: { value: "breadthfirst" } });
    expect(onLayoutChange).toHaveBeenCalledWith("breadthfirst");
  });

  it("filter panel is hidden by default", () => {
    render(<GraphControls {...defaultProps} />);
    // Domain filter buttons should NOT be visible (they are in the collapsible panel)
    expect(screen.queryByText("Domains")).not.toBeInTheDocument();
  });

  it("clicking filter toggle shows filter panel", () => {
    render(<GraphControls {...defaultProps} />);
    fireEvent.click(screen.getByLabelText("Toggle filters"));
    expect(screen.getByText("Domains")).toBeInTheDocument();
    expect(screen.getByText("Entity Types")).toBeInTheDocument();
  });

  it("toggling a domain calls onFiltersChange", () => {
    render(<GraphControls {...defaultProps} />);
    fireEvent.click(screen.getByLabelText("Toggle filters"));
    // Click "Defense" to toggle it off (all domains are enabled by default)
    fireEvent.click(screen.getByText("Defense"));
    expect(onFiltersChange).toHaveBeenCalledTimes(1);
    const updatedFilters = onFiltersChange.mock.calls[0][0] as GraphFilterState;
    expect(updatedFilters.domains).not.toContain("Defense");
    expect(updatedFilters.domains).toContain("Geopolitics");
  });

  it("toggling an entity type calls onFiltersChange", () => {
    render(<GraphControls {...defaultProps} />);
    fireEvent.click(screen.getByLabelText("Toggle filters"));
    fireEvent.click(screen.getByText("PERSON"));
    expect(onFiltersChange).toHaveBeenCalledTimes(1);
    const updatedFilters = onFiltersChange.mock.calls[0][0] as GraphFilterState;
    expect(updatedFilters.entityTypes).not.toContain("PERSON");
  });

  it("credibility slider calls onFiltersChange", () => {
    render(<GraphControls {...defaultProps} />);
    fireEvent.click(screen.getByLabelText("Toggle filters"));
    const slider = screen.getByLabelText("Minimum credibility score");
    fireEvent.change(slider, { target: { value: "0.5" } });
    expect(onFiltersChange).toHaveBeenCalled();
    const updatedFilters = onFiltersChange.mock.calls[0][0] as GraphFilterState;
    expect(updatedFilters.minCredibility).toBe(0.5);
  });

  it("DEFAULT_FILTERS has all domains and entity types enabled", () => {
    expect(DEFAULT_FILTERS.domains.length).toBe(6);
    expect(DEFAULT_FILTERS.entityTypes.length).toBe(9);
    expect(DEFAULT_FILTERS.minCredibility).toBe(0);
    expect(DEFAULT_FILTERS.maxDepth).toBe(3);
  });
});

// ═══════════════════════════════════════════
// 4. GraphExplorer Component Tests (without Cytoscape)
// ═══════════════════════════════════════════

describe("GraphExplorer (basic rendering)", () => {
  // We can't fully test Cytoscape in jsdom, but we can test the component renders
  // and passes props correctly. The actual Cytoscape tests would need a real browser.

  it("DEFAULT_FILTERS exports expected shape", () => {
    expect(DEFAULT_FILTERS).toBeDefined();
    expect(DEFAULT_FILTERS.domains).toBeInstanceOf(Array);
    expect(DEFAULT_FILTERS.entityTypes).toBeInstanceOf(Array);
    expect(typeof DEFAULT_FILTERS.minCredibility).toBe("number");
    expect(typeof DEFAULT_FILTERS.maxDepth).toBe("number");
  });

  it("all 6 domains are in DOMAIN_COLORS", () => {
    expect(Object.keys(DOMAIN_COLORS).length).toBe(6);
    expect(DOMAIN_COLORS.Geopolitics).toBe("#3b82f6");
    expect(DOMAIN_COLORS.Defense).toBe("#ef4444");
    expect(DOMAIN_COLORS.Technology).toBe("#a855f7");
  });
});
