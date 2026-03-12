"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { HelpCircle, TrendingUp, TrendingDown } from "lucide-react";

interface StatCardProps {
    label: string;
    value: string | number;
    subValue?: string;
    icon?: React.ElementType;
    iconLabel?: string;
    variant?: "saffron" | "navy" | "green" | "indigo";
    change?: number;
    changeLabel?: string;
}

const TOOLTIP_TEXTS: Record<string, string> = {
    "Total Entities": "Total number of entities tracked across all domains in the knowledge graph.",
    "Ingestion Rate": "Average number of documents ingested per minute from all connected sources.",
    "Active Alerts": "Number of unacknowledged alerts triggered by anomaly detection or watchlist rules.",
    "NLP Accuracy": "Average confidence score of the NLP entity extraction pipeline.",
    "Credibility Avg": "Mean credibility score across all facts in the knowledge graph.",
    "Active Sources": "Number of data sources currently online and ingesting data.",
    "Graph Nodes": "Total number of nodes (entities) in the Neo4j knowledge graph.",
    "Graph Edges": "Total number of relationships between entities in the knowledge graph.",
    "New Today": "Entities discovered and added to the graph in the last 24 hours.",
    "Contradictions": "Number of detected contradictions between sources awaiting review.",
    "Total Relationships": "Total number of typed relationships in the knowledge graph.",
};

const variantStyles = {
    saffron: {
        border: "border-l-teal-500",
        iconBg: "bg-teal-500/10",
        iconColor: "text-teal-500",
    },
    navy: {
        border: "border-l-navy-500",
        iconBg: "bg-navy-500/10",
        iconColor: "text-navy-500",
    },
    green: {
        border: "border-l-india-green-500",
        iconBg: "bg-india-green-500/10",
        iconColor: "text-india-green-500",
    },
    indigo: {
        border: "border-l-indigo-500",
        iconBg: "bg-indigo-500/10",
        iconColor: "text-indigo-500",
    },
};

export function StatCard({ label, value, subValue, icon: Icon, iconLabel, variant = "saffron", change, changeLabel }: StatCardProps) {
    const [showTooltip, setShowTooltip] = useState(false);
    const styles = variantStyles[variant];
    const isPositive = change !== undefined && change > 0;
    const isNegative = change !== undefined && change < 0;

    return (
        <div className={cn(
            "sl-card p-4 flex flex-col gap-2 relative group border-l-[3px]",
            styles.border,
        )}>
            <div className="flex items-center justify-between">
                <div
                    className="flex items-center gap-1 min-w-0 relative"
                    onMouseEnter={() => setShowTooltip(true)}
                    onMouseLeave={() => setShowTooltip(false)}
                >
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider whitespace-nowrap cursor-help transition-colors group-hover:text-slate-600 dark:group-hover:text-slate-300">
                        {label}
                    </span>
                    <HelpCircle className="w-3 h-3 text-slate-300 flex-shrink-0 cursor-help" />

                    {showTooltip && (
                        <div className="absolute bottom-full left-0 mb-2 w-48 p-2 bg-navy-700 text-white text-[10px] font-bold rounded-lg shadow-xl z-[100] border border-navy-600 pointer-events-none">
                            {TOOLTIP_TEXTS[label] || "Description for " + label}
                            <div className="absolute top-full left-4 border-8 border-transparent border-t-navy-700" />
                        </div>
                    )}
                </div>

                <div className={cn(
                    "w-10 h-10 rounded-xl flex items-center justify-center transition-all group-hover:scale-110",
                    styles.iconBg,
                )}>
                    {Icon ? (
                        <Icon className={cn("w-5 h-5", styles.iconColor)} strokeWidth={2} />
                    ) : iconLabel ? (
                        <span className={cn("text-[9px] font-black leading-none", styles.iconColor)}>
                            {iconLabel}
                        </span>
                    ) : null}
                </div>
            </div>

            <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-black text-navy-700 dark:text-slate-100 tracking-tight leading-none">
                    {value}
                </span>
                {subValue && (
                    <span className="text-[11px] font-bold text-slate-400">{subValue}</span>
                )}
            </div>

            {change !== undefined && (
                <div className="flex items-center gap-1.5 mt-1 pt-2 border-t border-slate-100 dark:border-navy-600">
                    <div className={cn(
                        "flex items-center gap-0.5 text-[11px] font-semibold rounded-full px-2 py-0.5",
                        isPositive && "bg-india-green-500/10 text-india-green-500",
                        isNegative && "bg-red-500/10 text-red-500",
                        !isPositive && !isNegative && "bg-slate-100 text-slate-500",
                    )}>
                        {isPositive && <TrendingUp className="w-3 h-3" />}
                        {isNegative && <TrendingDown className="w-3 h-3" />}
                        {isPositive && "+"}{change}%
                    </div>
                    <span className="text-[10px] text-slate-400">{changeLabel || "vs last period"}</span>
                </div>
            )}
        </div>
    );
}
