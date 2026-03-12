"use client";

import { useState, useCallback, useEffect } from "react";
import { Globe2, Map, X } from "lucide-react";
import { useDataContext } from "@/providers/DataContext";
import { IntelMap2D } from "@/components/dashboard/IntelMap2D";
import type { TatvaEntity } from "@/types/domain";
import { DOMAIN_COLORS, DOMAIN_ICONS } from "@/types/domain";
import dynamic from "next/dynamic";

// Dynamic import for IntelGlobe (WebGL / Three.js)
const IntelGlobe = dynamic(
  () => import("@/components/dashboard/IntelGlobe").then((m) => m.IntelGlobe),
  {
    ssr: false,
    loading: () => (
      <div className="flex items-center justify-center h-full bg-slate-900 rounded-lg">
        <div className="flex flex-col items-center gap-2">
          <div className="w-10 h-10 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-xs text-slate-400">Loading 3D globe...</span>
        </div>
      </div>
    ),
  }
);

type ViewMode = "3d" | "2d";

interface EntityInfoPopup {
  entity: TatvaEntity;
}

export default function GeospatialPage() {
  const { provider } = useDataContext();
  const [entities, setEntities] = useState<TatvaEntity[]>([]);
  const [viewMode, setViewMode] = useState<ViewMode>("2d");
  const [selectedEntity, setSelectedEntity] = useState<EntityInfoPopup | null>(null);
  const [loaded, setLoaded] = useState(false);

  // Load entities
  useEffect(() => {
    const load = async () => {
      try {
        const data = (await provider.getEntities()) as TatvaEntity[];
        setEntities(data);
      } catch {
        // Silently fail
      }
      setLoaded(true);
    };
    load();
  }, [provider]);

  const handleEntityClick = useCallback((entity: TatvaEntity) => {
    setSelectedEntity({ entity });
  }, []);

  return (
    <div className="p-4 space-y-3 h-[calc(100vh-64px)]">
      {/* Header bar */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-slate-800 dark:text-slate-100">
            🌍 Geospatial Intelligence
          </h1>
          <p className="text-xs text-slate-400">
            Entity locations, conflict zones, and intelligence hotspots
          </p>
        </div>

        {/* View toggle */}
        <div className="flex items-center gap-1 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-1 shadow-sm">
          <button
            onClick={() => setViewMode("3d")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium transition-colors ${
              viewMode === "3d"
                ? "bg-teal-100 dark:bg-teal-900/30 text-teal-700"
                : "text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-700"
            }`}
            aria-label="3D globe view"
            data-testid="toggle-3d"
          >
            <Globe2 className="w-3.5 h-3.5" />
            3D Globe
          </button>
          <button
            onClick={() => setViewMode("2d")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium transition-colors ${
              viewMode === "2d"
                ? "bg-teal-100 dark:bg-teal-900/30 text-teal-700"
                : "text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-700"
            }`}
            aria-label="2D map view"
            data-testid="toggle-2d"
          >
            <Map className="w-3.5 h-3.5" />
            2D Map
          </button>
        </div>
      </div>

      {/* Map / Globe container */}
      <div className="relative flex-1" style={{ height: "calc(100vh - 180px)" }}>
        {loaded ? (
          <>
            {viewMode === "3d" ? (
              <IntelGlobe entities={entities} onEntityClick={handleEntityClick} />
            ) : (
              <IntelMap2D entities={entities} onEntityClick={handleEntityClick} />
            )}
          </>
        ) : (
          <div className="flex items-center justify-center h-full bg-slate-900 rounded-lg">
            <div className="w-10 h-10 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" />
          </div>
        )}

        {/* Entity info popup */}
        {selectedEntity && (
          <div className="absolute top-4 right-4 w-72 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-xl z-20">
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-slate-700">
              <h3 className="text-sm font-bold text-slate-700 dark:text-slate-200">
                {DOMAIN_ICONS[selectedEntity.entity.domain]} {selectedEntity.entity.canonicalName}
              </h3>
              <button
                onClick={() => setSelectedEntity(null)}
                className="text-slate-400 hover:text-slate-600"
                aria-label="Close popup"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 space-y-2">
              <div className="flex items-center gap-2">
                <span
                  className="text-[10px] font-bold px-2 py-0.5 rounded-full text-white"
                  style={{ backgroundColor: DOMAIN_COLORS[selectedEntity.entity.domain] ?? "#64748b" }}
                >
                  {selectedEntity.entity.domain}
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400">
                  {selectedEntity.entity.type}
                </span>
              </div>
              {selectedEntity.entity.description && (
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {selectedEntity.entity.description}
                </p>
              )}
              <div className="flex items-center gap-3 text-[10px] text-slate-400">
                <span>Credibility: {Math.round(selectedEntity.entity.credibilityScore * 100)}%</span>
                {selectedEntity.entity.relationshipCount !== undefined && (
                  <span>{selectedEntity.entity.relationshipCount} relations</span>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
