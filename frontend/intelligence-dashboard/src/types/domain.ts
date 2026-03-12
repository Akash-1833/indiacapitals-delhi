/**
 * TATVA — Core domain types.
 * Shared across providers, hooks, and components.
 */

// ── Entity Types ──

export type EntityType =
  | "PERSON"
  | "ORGANIZATION"
  | "LOCATION"
  | "EVENT"
  | "TECHNOLOGY"
  | "RESOURCE"
  | "DOCUMENT"
  | "DATETIME"
  | "METRIC";

export type DomainName =
  | "Geopolitics"
  | "Economics"
  | "Defense"
  | "Technology"
  | "Climate"
  | "Society";

export const DOMAIN_COLORS: Record<DomainName, string> = {
  Geopolitics: "#000080",  // Navy blue
  Economics: "#138808",    // India green
  Defense: "#FF9933",      // Saffron
  Technology: "#6366F1",   // Indigo
  Climate: "#059669",      // Emerald
  Society: "#D97706",      // Amber
};

export const DOMAIN_ICONS: Record<DomainName, string> = {
  Geopolitics: "🌍",
  Economics: "📈",
  Defense: "🛡️",
  Technology: "💻",
  Climate: "🌡️",
  Society: "👥",
};

// ── Data Models ──

export interface TatvaEntity {
  id: string;
  canonicalName: string;
  type: EntityType;
  domain: DomainName;
  credibilityScore: number;
  description?: string;
  aliases?: string[];
  sourceCount?: number;
  relationshipCount?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface TatvaRelationship {
  id: string;
  sourceId: string;
  sourceName: string;
  targetId: string;
  targetName: string;
  type: string;
  description?: string;
  credibilityScore?: number;
  validFrom?: string;
  validTo?: string;
  isNegated?: boolean;
}

export interface NeighborhoodData {
  center: TatvaEntity;
  neighbors: TatvaEntity[];
  edges: TatvaRelationship[];
}

export interface PathData {
  from: TatvaEntity;
  to: TatvaEntity;
  path: TatvaEntity[];
  edges: TatvaRelationship[];
  hops: number;
}

export interface DomainStats {
  name: DomainName;
  entityCount: number;
  newToday: number;
  trending?: string;
  color: string;
}

export interface TatvaAlert {
  id: string;
  type: "ENTITY_ALERT" | "RELATIONSHIP_ALERT" | "ANOMALY_ALERT" | "CONTRADICTION_ALERT" | "THRESHOLD_ALERT" | "TREND_ALERT";
  priority: "INFO" | "WARNING" | "CRITICAL" | "FLASH";
  message: string;
  domain?: DomainName;
  entityId?: string;
  createdAt: string;
  acknowledged?: boolean;
}

export interface AskTatvaResponse {
  query: string;
  answer: string;
  confidence: number;
  sources: SourceCitation[];
  cypherQuery: string | null;
  entities?: TatvaEntity[];
  wasFiltered?: boolean;
}

export interface SourceCitation {
  sourceName: string;
  sourceTier: number;
  url?: string;
  publicationDate?: string;
}

export interface HealthStatus {
  status: string;
  mode: string;
  services: Record<string, string>;
}

export interface WhatsNewItem {
  type: "entity" | "relation" | "credibility" | "contradiction" | "anomaly";
  text: string;
  time: string;
  icon: string;
}
