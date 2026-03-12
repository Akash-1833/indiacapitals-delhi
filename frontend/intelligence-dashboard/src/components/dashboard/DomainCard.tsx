"use client";

import { Zap, ArrowRight, Globe2, TrendingUp as TrendUp, Shield, Cpu, CloudSun, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import type { DomainStats } from "@/types/domain";
import { useRouter } from "next/navigation";

interface DomainCardProps {
  domain: DomainStats;
}

const domainConfig: Record<string, {
  icon: React.ElementType;
  gradient: string;
  lightBg: string;
  accentText: string;
  borderAccent: string;
}> = {
  Geopolitics: {
    icon: Globe2,
    gradient: "from-navy-500 to-navy-600",
    lightBg: "bg-navy-50 dark:bg-navy-800/30",
    accentText: "text-navy-500 dark:text-navy-300",
    borderAccent: "border-navy-200 dark:border-navy-700",
  },
  Economics: {
    icon: TrendUp,
    gradient: "from-india-green-500 to-india-green-600",
    lightBg: "bg-india-green-50 dark:bg-india-green-800/20",
    accentText: "text-india-green-500 dark:text-india-green-300",
    borderAccent: "border-india-green-200 dark:border-india-green-700",
  },
  Defense: {
    icon: Shield,
    gradient: "from-teal-500 to-teal-700",
    lightBg: "bg-teal-50 dark:bg-saffron-800/20",
    accentText: "text-teal-700 dark:text-teal-300",
    borderAccent: "border-teal-200 dark:border-teal-800",
  },
  Technology: {
    icon: Cpu,
    gradient: "from-indigo-500 to-indigo-600",
    lightBg: "bg-indigo-50 dark:bg-indigo-800/20",
    accentText: "text-indigo-500 dark:text-indigo-300",
    borderAccent: "border-indigo-200 dark:border-indigo-700",
  },
  Climate: {
    icon: CloudSun,
    gradient: "from-emerald-500 to-emerald-600",
    lightBg: "bg-emerald-50 dark:bg-emerald-800/20",
    accentText: "text-emerald-500 dark:text-emerald-300",
    borderAccent: "border-emerald-200 dark:border-emerald-700",
  },
  Society: {
    icon: Users,
    gradient: "from-amber-500 to-amber-600",
    lightBg: "bg-amber-50 dark:bg-amber-800/20",
    accentText: "text-amber-600 dark:text-amber-300",
    borderAccent: "border-amber-200 dark:border-amber-700",
  },
};

/**
 * DomainCard — Displays one intelligence domain with KPIs.
 * Indian flag-themed design with tricolor domain gradient strips.
 */
export function DomainCard({ domain }: DomainCardProps) {
  const router = useRouter();
  const config = domainConfig[domain.name] || domainConfig.Geopolitics;
  const Icon = config.icon;

  return (
    <div
      onClick={() => router.push(`/domains?d=${encodeURIComponent(domain.name)}`)}
      onKeyDown={(e) => e.key === "Enter" && router.push(`/domains?d=${encodeURIComponent(domain.name)}`)}
      role="button"
      tabIndex={0}
      aria-label={`${domain.name} domain — ${domain.entityCount.toLocaleString()} entities, ${domain.newToday} new today`}
      className={cn(
        "sl-card cursor-pointer group overflow-hidden border focus:outline-none focus:ring-2 focus:ring-teal-400 focus:ring-offset-2",
        config.borderAccent,
      )}
    >
      {/* Top gradient strip */}
      <div className={cn("h-1 bg-gradient-to-r", config.gradient)} />

      <div className="p-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className={cn(
              "w-10 h-10 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform duration-200",
              config.lightBg,
            )}>
              <Icon className={cn("w-5 h-5", config.accentText)} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-navy-700 dark:text-slate-100 group-hover:text-teal-700 dark:group-hover:text-teal-400 transition-colors">
                {domain.name}
              </h3>
              <p className="text-[11px] text-slate-400 dark:text-slate-500">
                {domain.entityCount.toLocaleString()} entities
              </p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-teal-500
                                  group-hover:translate-x-1 transition-all duration-200" />
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 gap-2 mb-3">
          <div className={cn("rounded-lg px-2.5 py-1.5", config.lightBg)}>
            <p className="text-[10px] text-slate-400 uppercase tracking-wider">New Today</p>
            <p className={cn("text-lg font-bold", config.accentText)}>+{domain.newToday}</p>
          </div>
          <div className={cn("rounded-lg px-2.5 py-1.5", config.lightBg)}>
            <p className="text-[10px] text-slate-400 uppercase tracking-wider">Alerts</p>
            <p className={cn("text-lg font-bold text-teal-500")}>0</p>
          </div>
        </div>

        {/* Trending Topic */}
        {domain.trending && (
          <div className="flex items-center gap-2 px-2.5 py-2 rounded-lg bg-slate-50 dark:bg-navy-900 border border-slate-100 dark:border-navy-700">
            <Zap className="w-3 h-3 text-teal-500 flex-shrink-0" />
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              <span className="font-semibold text-navy-700 dark:text-slate-200">Trending:</span> {domain.trending}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
