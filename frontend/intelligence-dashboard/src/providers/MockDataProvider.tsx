import type { TatvaDataProvider } from "./DataContext";
import type {
  TatvaEntity,
  TatvaAlert,
  TatvaRelationship,
  DomainStats,
  NeighborhoodData,
  PathData,
  AskTatvaResponse,
  HealthStatus,
} from "@/types/domain";

/**
 * MockDataProvider — Returns typed JSON fixture data for the Mock panel.
 *
 * Used during development, demos, and testing. Returns static data that mimics
 * the real API responses without requiring running backend services.
 */

const MOCK_DOMAINS: DomainStats[] = [
  { name: "Geopolitics", entityCount: 12847, newToday: 42, trending: "India-China LAC tensions", color: "#3b82f6" },
  { name: "Economics", entityCount: 9234, newToday: 38, trending: "RBI policy rate decision", color: "#22c55e" },
  { name: "Defense", entityCount: 7892, newToday: 25, trending: "INS Arighat sea trials", color: "#ef4444" },
  { name: "Technology", entityCount: 6543, newToday: 67, trending: "CHIPS Act impact on India", color: "#a855f7" },
  { name: "Climate", entityCount: 4321, newToday: 18, trending: "Himalayan glacier melt report", color: "#f97316" },
  { name: "Society", entityCount: 5678, newToday: 31, trending: "Digital India rural penetration", color: "#eab308" },
];

const MOCK_ENTITIES: TatvaEntity[] = [
  { id: "e001", canonicalName: "India", type: "LOCATION", domain: "Geopolitics", credibilityScore: 0.98, description: "Republic of India — South Asian nation.", aliases: ["Bharat", "भारत"], sourceCount: 4520, relationshipCount: 1832 },
  { id: "e002", canonicalName: "Narendra Modi", type: "PERSON", domain: "Geopolitics", credibilityScore: 0.95, description: "Prime Minister of India since 2014.", aliases: ["PM Modi", "नरेंद्र मोदी"], sourceCount: 3100, relationshipCount: 945 },
  { id: "e003", canonicalName: "DRDO", type: "ORGANIZATION", domain: "Defense", credibilityScore: 0.92, description: "Defence Research and Development Organisation.", aliases: ["रक्षा अनुसंधान"], sourceCount: 890, relationshipCount: 456 },
  { id: "e004", canonicalName: "INS Arighat", type: "TECHNOLOGY", domain: "Defense", credibilityScore: 0.88, description: "Second Arihant-class nuclear-powered submarine.", sourceCount: 210, relationshipCount: 87 },
  { id: "e005", canonicalName: "CHIPS Act", type: "DOCUMENT", domain: "Technology", credibilityScore: 0.91, description: "US legislation for semiconductor manufacturing.", sourceCount: 680, relationshipCount: 234 },
  { id: "e006", canonicalName: "China", type: "LOCATION", domain: "Geopolitics", credibilityScore: 0.97, description: "People's Republic of China.", aliases: ["PRC", "中国"], sourceCount: 3800, relationshipCount: 1650 },
  { id: "e007", canonicalName: "QUAD", type: "ORGANIZATION", domain: "Geopolitics", credibilityScore: 0.90, description: "Quadrilateral Security Dialogue — India, USA, Japan, Australia.", aliases: ["Quad alliance"], sourceCount: 520, relationshipCount: 198 },
  { id: "e008", canonicalName: "Adani Group", type: "ORGANIZATION", domain: "Economics", credibilityScore: 0.82, description: "Indian multinational conglomerate.", aliases: ["Adani"], sourceCount: 1200, relationshipCount: 567 },
  { id: "e009", canonicalName: "Rafale", type: "TECHNOLOGY", domain: "Defense", credibilityScore: 0.93, description: "Dassault Rafale multi-role fighter aircraft.", sourceCount: 340, relationshipCount: 145 },
  { id: "e010", canonicalName: "Paris Climate Agreement", type: "DOCUMENT", domain: "Climate", credibilityScore: 0.96, description: "2015 international treaty on climate change.", sourceCount: 1500, relationshipCount: 320 },
];

const MOCK_RELATIONSHIPS: TatvaRelationship[] = [
  { id: "r001", sourceId: "e002", sourceName: "Narendra Modi", targetId: "e001", targetName: "India", type: "LEADS", description: "PM Modi leads India since 2014.", credibilityScore: 0.95, validFrom: "2014-05-26" },
  { id: "r002", sourceId: "e003", sourceName: "DRDO", targetId: "e001", targetName: "India", type: "BELONGS_TO", description: "DRDO is India's defense R&D body.", credibilityScore: 0.98 },
  { id: "r003", sourceId: "e001", sourceName: "India", targetId: "e006", targetName: "China", type: "DISPUTES_WITH", description: "Ongoing LAC border dispute.", credibilityScore: 0.90, validFrom: "1962-01-01" },
  { id: "r004", sourceId: "e001", sourceName: "India", targetId: "e007", targetName: "QUAD", type: "MEMBER_OF", description: "India is a founding member of QUAD.", credibilityScore: 0.95, validFrom: "2007-05-25" },
  { id: "r005", sourceId: "e003", sourceName: "DRDO", targetId: "e004", targetName: "INS Arighat", type: "DEVELOPS", description: "DRDO contributed to INS Arighat submarine technology.", credibilityScore: 0.88 },
];

const MOCK_ALERTS: TatvaAlert[] = [
  { id: "a001", type: "ANOMALY_ALERT", priority: "CRITICAL", message: "Spike in South China Sea naval activity mentions — 340% above baseline.", domain: "Defense", createdAt: new Date().toISOString() },
  { id: "a002", type: "CONTRADICTION_ALERT", priority: "WARNING", message: "Conflicting GDP growth figures: IMF reports 6.8%, RBI reports 7.2%.", domain: "Economics", createdAt: new Date().toISOString() },
  { id: "a003", type: "ENTITY_ALERT", priority: "INFO", message: "New entity detected: 'Project Kusha' — multi-layered air defense system.", domain: "Defense", entityId: "e-new-001", createdAt: new Date().toISOString() },
  { id: "a004", type: "TREND_ALERT", priority: "WARNING", message: "Emerging trend: Semiconductor supply chain diversification discussions +180%.", domain: "Technology", createdAt: new Date().toISOString() },
  { id: "a005", type: "RELATIONSHIP_ALERT", priority: "CRITICAL", message: "New alliance detected between India and France on submarine tech transfer.", domain: "Defense", createdAt: new Date().toISOString() },
];

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export const mockDataProvider: TatvaDataProvider = {
  mode: "mock",

  getEntities: async (_params?: Record<string, string>): Promise<TatvaEntity[]> => {
    await delay(200);
    return MOCK_ENTITIES;
  },

  getEntityById: async (id: string): Promise<TatvaEntity | null> => {
    await delay(100);
    return MOCK_ENTITIES.find((e) => e.id === id) ?? null;
  },

  search: async (query: string): Promise<TatvaEntity[]> => {
    await delay(300);
    const q = query.toLowerCase();
    return MOCK_ENTITIES.filter(
      (e) =>
        e.canonicalName.toLowerCase().includes(q) ||
        e.type.toLowerCase().includes(q) ||
        e.domain.toLowerCase().includes(q) ||
        (e.aliases ?? []).some((a) => a.toLowerCase().includes(q))
    );
  },

  getNeighborhood: async (entityId: string, _depth?: number): Promise<NeighborhoodData> => {
    await delay(200);
    const center = MOCK_ENTITIES.find((e) => e.id === entityId) ?? MOCK_ENTITIES[0];
    const neighbors = MOCK_ENTITIES.filter((e) => e.id !== entityId).slice(0, 4);
    const edges = MOCK_RELATIONSHIPS.filter(
      (r) => r.sourceId === entityId || r.targetId === entityId
    );
    return { center, neighbors, edges };
  },

  getPath: async (fromId: string, toId: string): Promise<PathData> => {
    await delay(300);
    const from = MOCK_ENTITIES.find((e) => e.id === fromId) ?? MOCK_ENTITIES[0];
    const to = MOCK_ENTITIES.find((e) => e.id === toId) ?? MOCK_ENTITIES[1];
    const intermediaries = MOCK_ENTITIES.filter((e) => e.id !== fromId && e.id !== toId).slice(0, 1);
    return { from, to, path: intermediaries, edges: [], hops: intermediaries.length + 1 };
  },

  getDomainStats: async (): Promise<DomainStats[]> => {
    await delay(150);
    return MOCK_DOMAINS;
  },

  getAlerts: async (_params?: Record<string, string>): Promise<TatvaAlert[]> => {
    await delay(200);
    return MOCK_ALERTS;
  },

  askTatva: async (question: string): Promise<AskTatvaResponse> => {
    await delay(500);
    return {
      query: question,
      answer:
        "Based on available intelligence, India has significantly expanded its defense partnerships in 2025, " +
        "with key deals including Rafale Marine procurement and submarine technology transfers. " +
        "Source credibility is HIGH (0.92) based on 4 corroborating sources.",
      confidence: 0.85,
      sources: [
        { sourceName: "Reuters", sourceTier: 1, url: "https://reuters.com/article/mock" },
        { sourceName: "PTI", sourceTier: 1 },
        { sourceName: "The Hindu", sourceTier: 2 },
      ],
      cypherQuery: "MATCH (a:Actor)-[r:TRADES_WITH]->(b:Actor) WHERE a.domain = 'Defense' RETURN a, r, b",
      entities: MOCK_ENTITIES.filter((e) => e.domain === "Defense"),
    };
  },

  getHealth: async (): Promise<HealthStatus> => {
    await delay(50);
    return {
      status: "healthy",
      mode: "mock",
      services: {
        neo4j: "mock",
        elasticsearch: "mock",
        kafka: "mock",
        redis: "mock",
        nlp: "mock",
        reasoning: "mock",
      },
    };
  },
};
