/**
 * T3-F1 Tests — Dual-Panel Data Provider Architecture
 *
 * Tests: DataContext, MockDataProvider, hooks, type integrity.
 */
import { describe, it, expect, vi } from "vitest";
import { renderHook, act, waitFor } from "@testing-library/react";
import React from "react";
import { mockDataProvider } from "@/providers/MockDataProvider";
import { DataContextProvider, useDataContext } from "@/providers/DataContext";
import type {
  TatvaEntity,
  TatvaAlert,
  DomainStats,
  NeighborhoodData,
  PathData,
  AskTatvaResponse,
  HealthStatus,
} from "@/types/domain";

// ── Helper: wrapper that provides DataContext ──

function createWrapper(initialMode: "live" | "mock" = "mock") {
  const liveProvider = { ...mockDataProvider, mode: "live" as const };
  return function Wrapper({ children }: { children: React.ReactNode }) {
    return (
      <DataContextProvider liveProvider={liveProvider} mockProvider={mockDataProvider}>
        {children}
      </DataContextProvider>
    );
  };
}

// ── 1. DataContext & Mode Switching ──

describe("DataContext", () => {
  it("defaults to live mode", () => {
    const wrapper = createWrapper();
    const { result } = renderHook(() => useDataContext(), { wrapper });
    expect(result.current.mode).toBe("live");
  });

  it("switches to mock mode via setMode", () => {
    const wrapper = createWrapper();
    const { result } = renderHook(() => useDataContext(), { wrapper });
    act(() => result.current.setMode("mock"));
    expect(result.current.mode).toBe("mock");
    expect(result.current.provider.mode).toBe("mock");
  });

  it("switches back to live mode", () => {
    const wrapper = createWrapper();
    const { result } = renderHook(() => useDataContext(), { wrapper });
    act(() => result.current.setMode("mock"));
    act(() => result.current.setMode("live"));
    expect(result.current.mode).toBe("live");
  });

  it("throws when used outside DataContextProvider", () => {
    // Suppress console.error for the expected error
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => {
      renderHook(() => useDataContext());
    }).toThrow("useDataContext must be used within a DataContextProvider");
    spy.mockRestore();
  });
});

// ── 2. MockDataProvider — Entity Operations ──

describe("MockDataProvider — Entities", () => {
  it("returns 10 mock entities", async () => {
    const entities = (await mockDataProvider.getEntities()) as TatvaEntity[];
    expect(entities).toHaveLength(10);
  });

  it("entities have required TatvaEntity fields", async () => {
    const entities = (await mockDataProvider.getEntities()) as TatvaEntity[];
    for (const e of entities) {
      expect(e.id).toBeDefined();
      expect(e.canonicalName).toBeDefined();
      expect(e.type).toBeDefined();
      expect(e.domain).toBeDefined();
      expect(typeof e.credibilityScore).toBe("number");
      expect(e.credibilityScore).toBeGreaterThanOrEqual(0);
      expect(e.credibilityScore).toBeLessThanOrEqual(1);
    }
  });

  it("getEntityById returns correct entity", async () => {
    const entity = (await mockDataProvider.getEntityById("e003")) as TatvaEntity;
    expect(entity).not.toBeNull();
    expect(entity.canonicalName).toBe("DRDO");
    expect(entity.type).toBe("ORGANIZATION");
    expect(entity.domain).toBe("Defense");
  });

  it("getEntityById returns null for unknown id", async () => {
    const entity = await mockDataProvider.getEntityById("nonexistent");
    expect(entity).toBeNull();
  });
});

// ── 3. MockDataProvider — Search ──

describe("MockDataProvider — Search", () => {
  it("searches by name", async () => {
    const results = (await mockDataProvider.search("Modi")) as TatvaEntity[];
    expect(results.length).toBeGreaterThanOrEqual(1);
    expect(results[0].canonicalName).toContain("Modi");
  });

  it("searches by domain", async () => {
    const results = (await mockDataProvider.search("Defense")) as TatvaEntity[];
    expect(results.length).toBeGreaterThanOrEqual(2);
    results.forEach((r) => expect(r.domain).toBe("Defense"));
  });

  it("searches by alias", async () => {
    const results = (await mockDataProvider.search("Bharat")) as TatvaEntity[];
    expect(results.length).toBeGreaterThanOrEqual(1);
    expect(results[0].canonicalName).toBe("India");
  });

  it("returns empty for no match", async () => {
    const results = (await mockDataProvider.search("zznonexistentzz")) as TatvaEntity[];
    expect(results).toHaveLength(0);
  });

  it("search is case-insensitive", async () => {
    const r1 = (await mockDataProvider.search("india")) as TatvaEntity[];
    const r2 = (await mockDataProvider.search("INDIA")) as TatvaEntity[];
    expect(r1.length).toBe(r2.length);
  });
});

// ── 4. MockDataProvider — Graph Operations ──

describe("MockDataProvider — Graph", () => {
  it("getNeighborhood returns typed NeighborhoodData", async () => {
    const data = (await mockDataProvider.getNeighborhood("e001")) as NeighborhoodData;
    expect(data.center).toBeDefined();
    expect(data.center.id).toBe("e001");
    expect(Array.isArray(data.neighbors)).toBe(true);
    expect(data.neighbors.length).toBeGreaterThan(0);
    expect(Array.isArray(data.edges)).toBe(true);
  });

  it("getNeighborhood returns relationships for entity", async () => {
    const data = (await mockDataProvider.getNeighborhood("e001")) as NeighborhoodData;
    // e001 (India) has relationships r001, r002, r003, r004
    expect(data.edges.length).toBeGreaterThanOrEqual(1);
  });

  it("getPath returns typed PathData", async () => {
    const data = (await mockDataProvider.getPath("e001", "e006")) as PathData;
    expect(data.from.id).toBe("e001");
    expect(data.to.id).toBe("e006");
    expect(typeof data.hops).toBe("number");
  });
});

// ── 5. MockDataProvider — Domain Stats ──

describe("MockDataProvider — Domains", () => {
  it("returns 6 domain stats", async () => {
    const domains = (await mockDataProvider.getDomainStats()) as DomainStats[];
    expect(domains).toHaveLength(6);
  });

  it("each domain has required fields", async () => {
    const domains = (await mockDataProvider.getDomainStats()) as DomainStats[];
    const expectedNames = ["Geopolitics", "Economics", "Defense", "Technology", "Climate", "Society"];
    for (const d of domains) {
      expect(expectedNames).toContain(d.name);
      expect(d.entityCount).toBeGreaterThan(0);
      expect(typeof d.newToday).toBe("number");
      expect(d.color).toMatch(/^#[0-9a-f]{6}$/i);
    }
  });

  it("domains have trending field", async () => {
    const domains = (await mockDataProvider.getDomainStats()) as DomainStats[];
    for (const d of domains) {
      expect(d.trending).toBeDefined();
      expect(typeof d.trending).toBe("string");
    }
  });
});

// ── 6. MockDataProvider — Alerts ──

describe("MockDataProvider — Alerts", () => {
  it("returns 5 mock alerts", async () => {
    const alerts = (await mockDataProvider.getAlerts()) as TatvaAlert[];
    expect(alerts).toHaveLength(5);
  });

  it("alerts have typed priority and type", async () => {
    const alerts = (await mockDataProvider.getAlerts()) as TatvaAlert[];
    const validTypes = ["ENTITY_ALERT", "RELATIONSHIP_ALERT", "ANOMALY_ALERT", "CONTRADICTION_ALERT", "THRESHOLD_ALERT", "TREND_ALERT"];
    const validPriorities = ["INFO", "WARNING", "CRITICAL", "FLASH"];
    for (const a of alerts) {
      expect(validTypes).toContain(a.type);
      expect(validPriorities).toContain(a.priority);
      expect(a.message).toBeDefined();
      expect(a.createdAt).toBeDefined();
    }
  });

  it("has at least one CRITICAL alert", async () => {
    const alerts = (await mockDataProvider.getAlerts()) as TatvaAlert[];
    const critical = alerts.filter((a) => a.priority === "CRITICAL");
    expect(critical.length).toBeGreaterThanOrEqual(1);
  });
});

// ── 7. MockDataProvider — Ask TATVA ──

describe("MockDataProvider — askTatva", () => {
  it("returns AskTatvaResponse with confidence", async () => {
    const response = (await mockDataProvider.askTatva("India defense deals 2025")) as AskTatvaResponse;
    expect(response.query).toBe("India defense deals 2025");
    expect(response.answer).toBeDefined();
    expect(response.answer.length).toBeGreaterThan(50);
    expect(response.confidence).toBeGreaterThan(0);
    expect(response.sources).toBeDefined();
    expect(response.sources.length).toBeGreaterThanOrEqual(1);
  });

  it("sources have tier information", async () => {
    const response = (await mockDataProvider.askTatva("test")) as AskTatvaResponse;
    for (const s of response.sources) {
      expect(s.sourceName).toBeDefined();
      expect(s.sourceTier).toBeGreaterThanOrEqual(1);
      expect(s.sourceTier).toBeLessThanOrEqual(5);
    }
  });

  it("includes Cypher query in response", async () => {
    const response = (await mockDataProvider.askTatva("test")) as AskTatvaResponse;
    expect(response.cypherQuery).not.toBeNull();
    expect(response.cypherQuery).toContain("MATCH");
  });
});

// ── 8. MockDataProvider — Health ──

describe("MockDataProvider — Health", () => {
  it("returns healthy status", async () => {
    const health = (await mockDataProvider.getHealth()) as HealthStatus;
    expect(health.status).toBe("healthy");
    expect(health.mode).toBe("mock");
    expect(health.services).toBeDefined();
  });

  it("all services show mock status", async () => {
    const health = (await mockDataProvider.getHealth()) as HealthStatus;
    const serviceNames = ["neo4j", "elasticsearch", "kafka", "redis", "nlp", "reasoning"];
    for (const svc of serviceNames) {
      expect(health.services[svc]).toBe("mock");
    }
  });
});

// ── 9. Type Safety ──

describe("Type Safety", () => {
  it("entity types are valid EntityType values", async () => {
    const validTypes = ["PERSON", "ORGANIZATION", "LOCATION", "EVENT", "TECHNOLOGY", "RESOURCE", "DOCUMENT", "DATETIME", "METRIC"];
    const entities = (await mockDataProvider.getEntities()) as TatvaEntity[];
    for (const e of entities) {
      expect(validTypes).toContain(e.type);
    }
  });

  it("domain names are valid DomainName values", async () => {
    const validDomains = ["Geopolitics", "Economics", "Defense", "Technology", "Climate", "Society"];
    const entities = (await mockDataProvider.getEntities()) as TatvaEntity[];
    for (const e of entities) {
      expect(validDomains).toContain(e.domain);
    }
  });

  it("credibility scores are in [0, 1]", async () => {
    const entities = (await mockDataProvider.getEntities()) as TatvaEntity[];
    for (const e of entities) {
      expect(e.credibilityScore).toBeGreaterThanOrEqual(0);
      expect(e.credibilityScore).toBeLessThanOrEqual(1);
    }
  });
});
