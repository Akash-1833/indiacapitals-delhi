"use client";

import { useMemo } from "react";
import type { TatvaEntity, DomainName } from "@/types/domain";
import { DOMAIN_COLORS, DOMAIN_ICONS } from "@/types/domain";
import { ENTITY_COORDINATES } from "./IntelGlobe";

interface IntelMap2DProps {
  entities: TatvaEntity[];
  onEntityClick: (entity: TatvaEntity) => void;
}

interface MapPoint {
  id: string;
  name: string;
  x: number; // percentage x (0-100)
  y: number; // percentage y (0-100)
  domain: DomainName;
  color: string;
  entity: TatvaEntity;
}

/**
 * Convert lat/lng to Mercator projection percentage coordinates.
 */
function latLngToXY(lat: number, lng: number): { x: number; y: number } {
  const x = ((lng + 180) / 360) * 100;
  const y = ((90 - lat) / 180) * 100;
  return { x, y };
}

/**
 * IntelMap2D — Simple 2D world map with entity markers.
 * Uses SVG for the map outline and positioned markers.
 */
export function IntelMap2D({ entities, onEntityClick }: IntelMap2DProps) {
  const points = useMemo(() => {
    return entities
      .map((e): MapPoint | null => {
        const coords = ENTITY_COORDINATES[e.canonicalName];
        if (!coords) return null;
        const { x, y } = latLngToXY(coords.lat, coords.lng);
        return {
          id: e.id,
          name: e.canonicalName,
          x,
          y,
          domain: e.domain,
          color: DOMAIN_COLORS[e.domain] ?? "#64748b",
          entity: e,
        };
      })
      .filter((p): p is MapPoint => p !== null);
  }, [entities]);

  return (
    <div
      className="relative w-full h-full bg-slate-900 rounded-lg overflow-hidden"
      data-testid="intel-map-2d"
    >
      {/* Map background — simple grid with continent outlines */}
      <div className="absolute inset-0">
        <svg viewBox="0 0 100 100" className="w-full h-full" preserveAspectRatio="none">
          {/* Grid lines */}
          {Array.from({ length: 7 }, (_, i) => (
            <line
              key={`h-${i}`}
              x1="0"
              y1={i * 15 + 5}
              x2="100"
              y2={i * 15 + 5}
              stroke="#1e293b"
              strokeWidth="0.2"
            />
          ))}
          {Array.from({ length: 13 }, (_, i) => (
            <line
              key={`v-${i}`}
              x1={i * 8}
              y1="0"
              x2={i * 8}
              y2="100"
              stroke="#1e293b"
              strokeWidth="0.2"
            />
          ))}
          {/* Equator */}
          <line x1="0" y1="50" x2="100" y2="50" stroke="#334155" strokeWidth="0.3" strokeDasharray="1 0.5" />
          {/* Prime meridian */}
          <line x1="50" y1="0" x2="50" y2="100" stroke="#334155" strokeWidth="0.3" strokeDasharray="1 0.5" />
        </svg>
      </div>

      {/* Entity markers */}
      {points.map((p) => (
        <button
          key={p.id}
          className="absolute transform -translate-x-1/2 -translate-y-1/2 group"
          style={{ left: `${p.x}%`, top: `${p.y}%` }}
          onClick={() => onEntityClick(p.entity)}
          aria-label={`${p.name} (${p.domain})`}
          data-testid={`map-marker-${p.id}`}
        >
          {/* Pulse ring */}
          <div
            className="absolute inset-0 rounded-full animate-ping opacity-30"
            style={{ backgroundColor: p.color, width: 20, height: 20, left: -4, top: -4 }}
          />
          {/* Dot */}
          <div
            className="w-3 h-3 rounded-full border-2 border-white shadow-lg cursor-pointer"
            style={{ backgroundColor: p.color }}
          />
          {/* Tooltip on hover */}
          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-10">
            <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg px-2 py-1 text-[10px] whitespace-nowrap border border-slate-200 dark:border-slate-700">
              <div className="font-bold text-slate-700 dark:text-slate-200">{p.name}</div>
              <div style={{ color: p.color }} className="font-medium">
                {DOMAIN_ICONS[p.domain]} {p.domain}
              </div>
            </div>
          </div>
        </button>
      ))}

      {/* Legend */}
      <div className="absolute bottom-3 left-3 bg-slate-800/80 backdrop-blur rounded-lg px-3 py-2 border border-slate-700">
        <div className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Domains</div>
        <div className="flex flex-wrap gap-2">
          {(Object.entries(DOMAIN_COLORS) as [DomainName, string][]).map(([name, color]) => (
            <div key={name} className="flex items-center gap-1">
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
              <span className="text-[9px] text-slate-400">{name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="absolute top-3 right-3 bg-slate-800/80 backdrop-blur rounded-lg px-3 py-2 border border-slate-700">
        <div className="text-[10px] text-slate-400">
          <span className="font-bold text-slate-200">{points.length}</span> entities plotted
        </div>
      </div>
    </div>
  );
}
