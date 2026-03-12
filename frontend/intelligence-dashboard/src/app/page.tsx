"use client";

export const dynamic = "force-dynamic";

import {
  Globe2,
  AlertTriangle,
  TrendingUp,
  Shield,
  Network,
  Layers,
  Activity,
  Database,
} from "lucide-react";
import { StatCard } from "@/components/dashboard/StatCard";
import { DomainCard } from "@/components/dashboard/DomainCard";
import { WhatsNewPanel } from "@/components/dashboard/WhatsNewPanel";
import { IngestionChart, EntityGrowthChart, TopEntitiesBar } from "@/components/dashboard/IngestionChart";
import { cn } from "@/lib/utils";
import { useState, useEffect } from "react";
import { useDataContext } from "@/providers/DataContext";
import type { DomainStats } from "@/types/domain";

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState("OVERVIEW");
  const { provider } = useDataContext();
  const [domains, setDomains] = useState<DomainStats[]>([]);
  const [alertCount, setAlertCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function fetchData() {
      setLoading(true);
      try {
        const [domainData, alertData] = await Promise.all([
          provider.getDomainStats(),
          provider.getAlerts(),
        ]);
        if (!cancelled) {
          setDomains(domainData as DomainStats[]);
          setAlertCount((alertData as unknown[]).length);
        }
      } catch {
        // Fallback — provider may not be available
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    fetchData();
    return () => { cancelled = true; };
  }, [provider]);

  const totalEntities = domains.reduce((sum, d) => sum + d.entityCount, 0);
  const totalNewToday = domains.reduce((sum, d) => sum + d.newToday, 0);

  return (
    <div className="p-6 space-y-6 max-w-[1600px] mx-auto min-h-screen">
      {/* Top Tabs */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex bg-white dark:bg-navy-800 rounded-xl p-1 shadow-card border border-slate-200 dark:border-navy-600">
          {["OVERVIEW", "INGESTION", "SYSTEM HEALTH"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                "px-4 py-2 rounded-lg text-[11px] font-black transition-all flex items-center gap-1.5 cursor-pointer",
                activeTab === tab
                  ? "bg-teal-500 text-white shadow-saffron"
                  : "text-slate-400 hover:text-navy-700 dark:hover:text-slate-300 hover:bg-slate-50 dark:hover:bg-navy-700"
              )}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Stat Cards — 6 across */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard
          icon={Network}
          label="Total Entities"
          value={loading ? "..." : totalEntities.toLocaleString()}
          variant="saffron"
          change={12.5}
          changeLabel="this week"
        />
        <StatCard
          icon={Layers}
          label="Total Relationships"
          value={loading ? "..." : "182,450"}
          variant="navy"
          change={8.3}
          changeLabel="this week"
        />
        <StatCard
          icon={Activity}
          label="Ingestion Rate"
          value="342/hr"
          variant="green"
          change={15.2}
          changeLabel="vs yesterday"
        />
        <StatCard
          icon={Shield}
          label="Credibility Avg"
          value="0.78"
          variant="saffron"
          change={-2.1}
          changeLabel="this week"
        />
        <StatCard
          icon={Database}
          label="Active Sources"
          value="156"
          variant="navy"
          change={3}
          changeLabel="new sources"
        />
        <StatCard
          icon={AlertTriangle}
          label="Active Alerts"
          value={loading ? "..." : String(alertCount)}
          variant="green"
          change={-8}
          changeLabel="vs yesterday"
        />
      </div>

      {/* Domain Cards Grid */}
      <div>
        <h2 className="text-sm font-bold text-navy-700 dark:text-slate-300 mb-3 uppercase tracking-wider flex items-center gap-2">
          <div className="w-1 h-4 bg-teal-500 rounded-full" />
          Strategic Domains
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          {loading
            ? Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="sl-card p-4 h-48 animate-pulse bg-slate-100 dark:bg-navy-800"
                />
              ))
            : domains.map((domain) => (
                <DomainCard key={domain.name} domain={domain} />
              ))}
        </div>
      </div>

      {/* What's New Panel */}
      <WhatsNewPanel />

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <IngestionChart />
        <EntityGrowthChart />
      </div>

      {/* Top Entities */}
      <TopEntitiesBar />
    </div>
  );
}
