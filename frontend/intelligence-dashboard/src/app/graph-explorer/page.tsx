"use client";

import { useState, useRef, useCallback } from "react";
import { Search, Globe2 } from "lucide-react";
import { useDataContext } from "@/providers/DataContext";
import { GraphExplorer } from "@/components/graph/GraphExplorer";
import { GraphControls, DEFAULT_FILTERS } from "@/components/graph/GraphControls";
import { NodeInfoPanel } from "@/components/graph/NodeInfoPanel";
import { GraphContextMenu } from "@/components/graph/GraphContextMenu";
import type { GraphFilterState } from "@/components/graph/GraphControls";
import type { TatvaEntity, TatvaRelationship } from "@/types/domain";

export default function GraphExplorerPage() {
  const { provider } = useDataContext();

  // Graph data
  const [entities, setEntities] = useState<TatvaEntity[]>([]);
  const [relationships, setRelationships] = useState<TatvaRelationship[]>([]);
  const [loaded, setLoaded] = useState(false);

  // Controls state
  const [filters, setFilters] = useState<GraphFilterState>(DEFAULT_FILTERS);
  const [layout, setLayout] = useState("cose");

  // Panels
  const [selectedEntity, setSelectedEntity] = useState<TatvaEntity | null>(null);
  const [contextMenu, setContextMenu] = useState<{ entity: TatvaEntity; position: { x: number; y: number } } | null>(null);

  // Search
  const [searchQuery, setSearchQuery] = useState("");

  // Cytoscape ref for zoom/fit controls
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const cyRef = useRef<any>(null);

  // Load initial data
  const loadGraph = useCallback(async () => {
    try {
      const allEntities = (await provider.getEntities()) as TatvaEntity[];
      setEntities(allEntities);
      // Attempt to get relationships from neighborhood of first entity
      if (allEntities.length > 0) {
        const neighborhood = (await provider.getNeighborhood(allEntities[0].id, 2)) as { center: TatvaEntity; neighbors: TatvaEntity[]; edges: TatvaRelationship[] };
        // Merge all neighbors with the existing entities (dedup)
        const merged = new Map<string, TatvaEntity>();
        allEntities.forEach((e) => merged.set(e.id, e));
        neighborhood.neighbors.forEach((e: TatvaEntity) => merged.set(e.id, e));
        merged.set(neighborhood.center.id, neighborhood.center);
        setEntities(Array.from(merged.values()));
        setRelationships(neighborhood.edges);
      }
      setLoaded(true);
    } catch {
      setLoaded(true);
    }
  }, [provider]);

  // Auto-load on mount
  useState(() => {
    loadGraph();
  });

  // Handlers
  const handleNodeClick = useCallback((entity: TatvaEntity) => {
    setSelectedEntity(entity);
    setContextMenu(null);
  }, []);

  const handleNodeRightClick = useCallback((entity: TatvaEntity, position: { x: number; y: number }) => {
    setContextMenu({ entity, position });
  }, []);

  const handleCanvasClick = useCallback(() => {
    setSelectedEntity(null);
    setContextMenu(null);
  }, []);

  const handleExpandNeighborhood = useCallback(
    async (entityId: string) => {
      try {
        const neighborhood = (await provider.getNeighborhood(entityId, 2)) as { center: TatvaEntity; neighbors: TatvaEntity[]; edges: TatvaRelationship[] };
        const merged = new Map<string, TatvaEntity>();
        entities.forEach((e) => merged.set(e.id, e));
        neighborhood.neighbors.forEach((e: TatvaEntity) => merged.set(e.id, e));
        merged.set(neighborhood.center.id, neighborhood.center);
        setEntities(Array.from(merged.values()));

        const edgeMap = new Map<string, TatvaRelationship>();
        relationships.forEach((r) => edgeMap.set(r.id, r));
        neighborhood.edges.forEach((r: TatvaRelationship) => edgeMap.set(r.id, r));
        setRelationships(Array.from(edgeMap.values()));
      } catch {
        // Silently fail
      }
    },
    [provider, entities, relationships]
  );

  const handleFindPath = useCallback(
    async (fromId: string) => {
      // Simple: find path to first entity that isn't the selected one
      const target = entities.find((e) => e.id !== fromId);
      if (!target) return;
      try {
        const pathData = (await provider.getPath(fromId, target.id)) as { path: TatvaEntity[]; edges: TatvaRelationship[] };
        const merged = new Map<string, TatvaEntity>();
        entities.forEach((e) => merged.set(e.id, e));
        pathData.path.forEach((e: TatvaEntity) => merged.set(e.id, e));
        setEntities(Array.from(merged.values()));

        const edgeMap = new Map<string, TatvaRelationship>();
        relationships.forEach((r) => edgeMap.set(r.id, r));
        pathData.edges.forEach((r: TatvaRelationship) => edgeMap.set(r.id, r));
        setRelationships(Array.from(edgeMap.values()));
      } catch {
        // Silently fail
      }
    },
    [provider, entities, relationships]
  );

  // Zoom / fit controls
  const handleZoomIn = useCallback(() => {
    if (cyRef.current) {
      const z = cyRef.current.zoom();
      cyRef.current.zoom({ level: z * 1.3, renderedPosition: { x: cyRef.current.width() / 2, y: cyRef.current.height() / 2 } });
    }
  }, []);

  const handleZoomOut = useCallback(() => {
    if (cyRef.current) {
      const z = cyRef.current.zoom();
      cyRef.current.zoom({ level: z / 1.3, renderedPosition: { x: cyRef.current.width() / 2, y: cyRef.current.height() / 2 } });
    }
  }, []);

  const handleFitView = useCallback(() => {
    if (cyRef.current) {
      cyRef.current.fit(undefined, 40);
    }
  }, []);

  const handleReset = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
    setLayout("cose");
    setSelectedEntity(null);
    setContextMenu(null);
    loadGraph();
  }, [loadGraph]);

  // Filtered search
  const handleSearch = useCallback(() => {
    if (!searchQuery.trim() || !cyRef.current) return;
    const q = searchQuery.trim().toLowerCase();
    const matched = entities.find(
      (e) =>
        e.canonicalName.toLowerCase().includes(q) ||
        e.aliases?.some((a) => a.toLowerCase().includes(q))
    );
    if (matched) {
      setSelectedEntity(matched);
      // Center on matched node
      const node = cyRef.current.$(`#${matched.id}`);
      if (node.length) {
        cyRef.current.animate({ center: { eles: node }, zoom: 2 }, { duration: 400 });
      }
    }
  }, [searchQuery, entities]);

  return (
    <div className="flex h-[calc(100vh-64px)]">
      {/* Main content */}
      <div className="flex-1 flex flex-col p-4 gap-3 overflow-hidden">
        {/* Search Bar */}
        <div className="flex items-center gap-3">
          <div className="flex-1 flex items-center gap-2 bg-white dark:bg-slate-800 rounded-lg px-4 py-2.5 border border-slate-200 dark:border-slate-700 shadow-sm">
            <Search className="w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search entities by name, alias, or type..."
              className="bg-transparent text-sm text-slate-700 dark:text-slate-200 placeholder:text-slate-400 outline-none w-full"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              aria-label="Search graph entities"
            />
          </div>
          <GraphControls
            filters={filters}
            onFiltersChange={setFilters}
            onZoomIn={handleZoomIn}
            onZoomOut={handleZoomOut}
            onFitView={handleFitView}
            onReset={handleReset}
            layout={layout}
            onLayoutChange={setLayout}
          />
        </div>

        {/* Graph Canvas */}
        <div className="flex-1 relative bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
          {loaded && entities.length > 0 ? (
            <>
              <GraphExplorer
                entities={entities}
                relationships={relationships}
                filters={filters}
                layout={layout}
                onNodeClick={handleNodeClick}
                onNodeRightClick={handleNodeRightClick}
                onCanvasClick={handleCanvasClick}
                cyRef={cyRef}
              />

              {/* Context Menu */}
              {contextMenu && (
                <GraphContextMenu
                  entity={contextMenu.entity}
                  position={contextMenu.position}
                  onClose={() => setContextMenu(null)}
                  onExpandNeighborhood={handleExpandNeighborhood}
                  onFindPath={handleFindPath}
                />
              )}
            </>
          ) : loaded && entities.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center p-12">
              <Globe2 className="w-16 h-16 text-slate-200 dark:text-slate-600 mb-4" />
              <h3 className="text-slate-600 dark:text-slate-300 text-lg font-bold mb-2">
                No Entities Found
              </h3>
              <p className="text-slate-400 text-sm max-w-md">
                The knowledge graph is empty. Ingest some data first.
              </p>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full">
              <div className="w-10 h-10 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" />
              <span className="text-sm text-slate-400 mt-3">Loading graph data...</span>
            </div>
          )}

          {/* Stats bar */}
          <div className="absolute bottom-0 left-0 right-0 flex items-center gap-4 px-4 py-2 bg-white/80 dark:bg-slate-800/80 backdrop-blur border-t border-slate-100 dark:border-slate-700 text-[10px] text-slate-400">
            <span>{entities.length} nodes</span>
            <span>{relationships.length} edges</span>
            <span>Layout: {layout}</span>
            <span>Min credibility: {filters.minCredibility.toFixed(1)}</span>
          </div>
        </div>
      </div>

      {/* Node Info Panel (side panel) */}
      {selectedEntity && (
        <NodeInfoPanel
          entity={selectedEntity}
          onClose={() => setSelectedEntity(null)}
          onExpandNeighborhood={handleExpandNeighborhood}
          onFindPath={handleFindPath}
        />
      )}
    </div>
  );
}
