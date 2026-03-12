"use client";

import { useState, useCallback, useMemo } from "react";
import dynamic from "next/dynamic";
import type { TatvaEntity, DomainName } from "@/types/domain";
import { DOMAIN_COLORS, DOMAIN_ICONS } from "@/types/domain";
import { Globe2, Map, Layers, X } from "lucide-react";

// Dynamic import for react-globe.gl (requires browser APIs / WebGL)
const Globe = dynamic(() => import("react-globe.gl").then((m) => m.default), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-full">
      <div className="w-10 h-10 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" />
    </div>
  ),
});

/** Lat/lng coordinates for entities (mock geo-coding) */
export const ENTITY_COORDINATES: Record<string, { lat: number; lng: number }> = {
  "India": { lat: 20.5937, lng: 78.9629 },
  "China": { lat: 35.8617, lng: 104.1954 },
  "USA": { lat: 37.0902, lng: -95.7129 },
  "Russia": { lat: 61.524, lng: 105.3188 },
  "France": { lat: 46.2276, lng: 2.2137 },
  "Australia": { lat: -25.2744, lng: 133.7751 },
  "Japan": { lat: 36.2048, lng: 138.2529 },
  "Pakistan": { lat: 30.3753, lng: 69.3451 },
  "New Delhi": { lat: 28.6139, lng: 77.209 },
  "Mumbai": { lat: 19.076, lng: 72.8777 },
  "Beijing": { lat: 39.9042, lng: 116.4074 },
  "Washington": { lat: 38.9072, lng: -77.0369 },
  "QUAD": { lat: 25.0, lng: 140.0 },
  "DRDO": { lat: 28.6128, lng: 77.2295 },
};

interface GeoEntityPoint {
  id: string;
  name: string;
  lat: number;
  lng: number;
  domain: DomainName;
  color: string;
  size: number;
  entity: TatvaEntity;
}

interface IntelGlobeProps {
  entities: TatvaEntity[];
  onEntityClick: (entity: TatvaEntity) => void;
}

/**
 * IntelGlobe — 3D globe with entity markers colored by domain.
 * Uses react-globe.gl (Three.js WebGL).
 */
export function IntelGlobe({ entities, onEntityClick }: IntelGlobeProps) {
  const points = useMemo(() => {
    return entities
      .map((e): GeoEntityPoint | null => {
        const coords = ENTITY_COORDINATES[e.canonicalName];
        if (!coords) return null;
        return {
          id: e.id,
          name: e.canonicalName,
          lat: coords.lat,
          lng: coords.lng,
          domain: e.domain,
          color: DOMAIN_COLORS[e.domain] ?? "#64748b",
          size: Math.max(0.3, Math.min(1.5, (e.relationshipCount ?? 1) * 0.1)),
          entity: e,
        };
      })
      .filter((p): p is GeoEntityPoint => p !== null);
  }, [entities]);

  return (
    <div className="w-full h-full" data-testid="intel-globe">
      <Globe
        globeImageUrl="//unpkg.com/three-globe/example/img/earth-blue-marble.jpg"
        backgroundImageUrl="//unpkg.com/three-globe/example/img/night-sky.png"
        pointsData={points}
        pointLat="lat"
        pointLng="lng"
        pointColor="color"
        pointAltitude="size"
        pointRadius={0.4}
        pointLabel={(d: object) => {
          const p = d as GeoEntityPoint;
          return `<div style="text-align:center;font-size:12px;font-family:Inter,sans-serif">
            <b>${p.name}</b><br/>
            <span style="color:${p.color}">${p.domain}</span>
          </div>`;
        }}
        onPointClick={(point: object) => {
          const p = point as GeoEntityPoint;
          if (p.entity) onEntityClick(p.entity);
        }}
        width={typeof window !== "undefined" ? window.innerWidth * 0.7 : 800}
        height={typeof window !== "undefined" ? window.innerHeight - 180 : 600}
      />
    </div>
  );
}
