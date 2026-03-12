"use client";

import { useRef, useEffect, useCallback, useState, type MouseEvent } from "react";
import type { TatvaEntity, TatvaRelationship, DomainName } from "@/types/domain";
import { DOMAIN_COLORS } from "@/types/domain";
import type { GraphFilterState } from "./GraphControls";

// Cytoscape is imported dynamically to avoid SSR issues
type CytoscapeInstance = import("cytoscape").Core;

interface GraphExplorerProps {
  entities: TatvaEntity[];
  relationships: TatvaRelationship[];
  filters: GraphFilterState;
  layout: string;
  onNodeClick: (entity: TatvaEntity) => void;
  onNodeRightClick: (entity: TatvaEntity, position: { x: number; y: number }) => void;
  onCanvasClick: () => void;
  /** Ref forwarded so parent can call cy methods */
  cyRef?: React.MutableRefObject<CytoscapeInstance | null>;
}

/**
 * Map EntityType → shape for Cytoscape.
 */
const TYPE_SHAPES: Record<string, string> = {
  PERSON: "ellipse",
  ORGANIZATION: "round-rectangle",
  LOCATION: "diamond",
  EVENT: "star",
  TECHNOLOGY: "hexagon",
  RESOURCE: "triangle",
  DOCUMENT: "rectangle",
  DATETIME: "round-pentagon",
  METRIC: "barrel",
};

/**
 * GraphExplorer — Interactive Cytoscape.js graph canvas.
 * Nodes sized by importance (relationship count), colored by domain.
 * Edges styled with type labels.
 */
export function GraphExplorer({
  entities,
  relationships,
  filters,
  layout,
  onNodeClick,
  onNodeRightClick,
  onCanvasClick,
  cyRef,
}: GraphExplorerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const internalCyRef = useRef<CytoscapeInstance | null>(null);
  const entityMapRef = useRef<Map<string, TatvaEntity>>(new Map());
  const [ready, setReady] = useState(false);

  // Build entity lookup map
  useEffect(() => {
    const map = new Map<string, TatvaEntity>();
    entities.forEach((e) => map.set(e.id, e));
    entityMapRef.current = map;
  }, [entities]);

  // Filter entities and relationships
  const filteredEntities = entities.filter((e) => {
    if (!filters.domains.includes(e.domain)) return false;
    if (!filters.entityTypes.includes(e.type)) return false;
    if (e.credibilityScore < filters.minCredibility) return false;
    return true;
  });

  const filteredEntityIds = new Set(filteredEntities.map((e) => e.id));

  const filteredRelationships = relationships.filter(
    (r) => filteredEntityIds.has(r.sourceId) && filteredEntityIds.has(r.targetId)
  );

  // Initialize Cytoscape
  useEffect(() => {
    if (!containerRef.current) return;

    let cy: CytoscapeInstance;
    let mounted = true;

    const initCytoscape = async () => {
      const cytoscape = (await import("cytoscape")).default;

      if (!mounted || !containerRef.current) return;

      cy = cytoscape({
        container: containerRef.current,
        style: [
          // Node styles
          {
            selector: "node",
            style: {
              label: "data(label)",
              "text-valign": "bottom" as const,
              "text-halign": "center" as const,
              "font-size": "10px",
              "font-family": "Inter, sans-serif",
              "font-weight": "bold" as const,
              color: "#64748b",
              "text-margin-y": 4,
              "text-max-width": "80px",
              "text-wrap": "ellipsis" as const,
              width: "data(size)",
              height: "data(size)",
              "background-color": "data(color)",
              "border-width": 2,
              "border-color": "#ffffff",
              "overlay-padding": 4,
              "overlay-opacity": 0,
              shape: "data(shape)" as unknown as "ellipse",
            },
          },
          // Selected node
          {
            selector: "node:selected",
            style: {
              "border-width": 3,
              "border-color": "#0d9488",
              "overlay-opacity": 0.1,
              "overlay-color": "#0d9488",
            },
          },
          // Hovered node
          {
            selector: "node:active",
            style: {
              "overlay-opacity": 0.15,
              "overlay-color": "#0d9488",
            },
          },
          // Edge styles
          {
            selector: "edge",
            style: {
              width: "data(width)",
              "line-color": "#cbd5e1",
              "target-arrow-color": "#cbd5e1",
              "target-arrow-shape": "triangle" as const,
              "curve-style": "bezier" as const,
              label: "data(label)",
              "font-size": "8px",
              "font-family": "Inter, sans-serif",
              color: "#94a3b8",
              "text-rotation": "autorotate" as const,
              "text-margin-y": -8,
              "text-background-color": "#ffffff",
              "text-background-opacity": 0.8,
              "text-background-padding": "2px" as unknown as undefined,
              opacity: 0.7,
            },
          },
          // Selected edge
          {
            selector: "edge:selected",
            style: {
              "line-color": "#0d9488",
              "target-arrow-color": "#0d9488",
              opacity: 1,
            },
          },
        ],
        layout: { name: layout },
        minZoom: 0.1,
        maxZoom: 5,
        wheelSensitivity: 0.3,
        boxSelectionEnabled: false,
      });

      internalCyRef.current = cy;
      if (cyRef) cyRef.current = cy;

      // Event handlers
      cy.on("tap", "node", (evt) => {
        const nodeId = evt.target.data("id");
        const entity = entityMapRef.current.get(nodeId);
        if (entity) onNodeClick(entity);
      });

      cy.on("cxttap", "node", (evt) => {
        const nodeId = evt.target.data("id");
        const entity = entityMapRef.current.get(nodeId);
        if (entity) {
          const pos = evt.renderedPosition;
          onNodeRightClick(entity, { x: pos.x, y: pos.y });
        }
      });

      cy.on("tap", (evt) => {
        if (evt.target === cy) {
          onCanvasClick();
        }
      });

      setReady(true);
    };

    initCytoscape();

    return () => {
      mounted = false;
      if (cy) cy.destroy();
      internalCyRef.current = null;
      if (cyRef) cyRef.current = null;
    };
    // Only run on mount/unmount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update graph data when entities/relationships/filters change
  useEffect(() => {
    const cy = internalCyRef.current;
    if (!cy) return;

    // Build Cytoscape elements
    const nodes = filteredEntities.map((e) => {
      const size = Math.max(20, Math.min(60, 20 + (e.relationshipCount ?? 0) * 3));
      const color = DOMAIN_COLORS[e.domain as DomainName] ?? "#64748b";
      const shape = TYPE_SHAPES[e.type] ?? "ellipse";
      return {
        group: "nodes" as const,
        data: {
          id: e.id,
          label: e.canonicalName,
          size,
          color,
          shape,
          type: e.type,
          domain: e.domain,
          credibility: e.credibilityScore,
        },
      };
    });

    const edges = filteredRelationships.map((r) => ({
      group: "edges" as const,
      data: {
        id: r.id,
        source: r.sourceId,
        target: r.targetId,
        label: r.type.replace(/_/g, " "),
        width: r.credibilityScore ? Math.max(1, r.credibilityScore * 4) : 2,
      },
    }));

    // Batch update — remove old, add new
    cy.batch(() => {
      cy.elements().remove();
      cy.add([...nodes, ...edges]);
    });

    // Run layout — cast to any to allow engine-specific options
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (cy as any).layout({
      name: layout,
      animate: true,
      animationDuration: 500,
      fit: true,
      padding: 40,
      ...(layout === "cose"
        ? {
            idealEdgeLength: 120,
            nodeRepulsion: 8000,
            nodeOverlap: 30,
            gravity: 0.3,
          }
        : {}),
      ...(layout === "breadthfirst" ? { directed: true, spacingFactor: 1.5 } : {}),
      ...(layout === "concentric"
        ? {
            concentric: (node: { data: (key: string) => number }) => node.data("credibility") ?? 0.5,
            levelWidth: () => 2,
          }
        : {}),
    }).run();
  }, [filteredEntities, filteredRelationships, layout]);

  // Expose zoom/fit methods via ref callbacks from parent
  // Instead of exposing the cy ref, we let the parent pass callbacks that use cyRef

  return (
    <div className="relative w-full h-full">
      <div
        ref={containerRef}
        className="w-full h-full bg-slate-50 dark:bg-slate-900 rounded-lg"
        data-testid="graph-canvas"
      />
      {!ready && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-50 dark:bg-slate-900 rounded-lg">
          <div className="flex flex-col items-center gap-2">
            <div className="w-8 h-8 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-xs text-slate-400">Loading graph...</span>
          </div>
        </div>
      )}
    </div>
  );
}
