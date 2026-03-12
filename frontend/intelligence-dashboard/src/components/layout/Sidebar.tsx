"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    BarChart2,
    Search,
    MessageSquare,
    Globe2,
    AlertTriangle,
    Database,
    FileText,
    ClipboardList,
    Settings,
    HelpCircle,
    Activity,
    Eye,
    ChevronLeft,
    ChevronRight,
    Network,
    Map,
    TrendingUp,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface NavItem {
    name: string;
    icon: React.ElementType;
    href: string;
    section?: string;
    badge?: number;
}

const menuItems: NavItem[] = [
    { name: "Dashboard", icon: BarChart2, href: "/", section: "OVERVIEW" },
    { name: "Graph Explorer", icon: Network, href: "/graph-explorer", section: "INTELLIGENCE" },
    { name: "Ask TATVA", icon: MessageSquare, href: "/ask-tatva" },
    { name: "Search", icon: Search, href: "/search" },
    { name: "Geospatial", icon: Map, href: "/geospatial" },
    { name: "Domains", icon: Globe2, href: "/domains", section: "ANALYSIS" },
    { name: "Trends", icon: TrendingUp, href: "/timeline" },
    { name: "Alerts", icon: AlertTriangle, href: "/alerts", badge: 5 },
    { name: "Reports", icon: FileText, href: "/reports", section: "OUTPUTS" },
    { name: "Sources", icon: Database, href: "/sources" },
    { name: "Watchlist", icon: Eye, href: "/watchlist" },
    { name: "Audit Log", icon: ClipboardList, href: "/audit", section: "ADMIN" },
    { name: "System Health", icon: Activity, href: "/system-health" },
    { name: "Settings", icon: Settings, href: "/settings" },
];

export function Sidebar() {
    const pathname = usePathname();
    const [collapsed, setCollapsed] = useState(false);

    const isActive = (href: string) => pathname === href || (href !== "/" && pathname?.startsWith(href + "/"));

    let lastSection = "";

    return (
        <aside
            className={cn(
                "h-screen flex flex-col flex-shrink-0 transition-all duration-300 ease-in-out bg-navy-700",
                collapsed ? "w-[72px]" : "w-64"
            )}
        >
            {/* Tricolor top bar */}
            <div className="tricolor-bar w-full flex-shrink-0" />

            {/* Logo */}
            <div className="flex items-center gap-3 px-5 py-4 border-b border-white/10 flex-shrink-0">
                <div className="relative w-9 h-9 flex-shrink-0">
                    <div className="absolute inset-0 rounded-full bg-gradient-to-br from-teal-500 to-india-green-500 opacity-80" />
                    <div className="absolute inset-[3px] rounded-full bg-navy-700 flex items-center justify-center">
                        <span className="text-white font-bold text-sm">T</span>
                    </div>
                </div>
                {!collapsed && (
                    <div className="animate-fade-in">
                        <h1 className="text-white font-bold text-lg tracking-wide">TATVA</h1>
                        <p className="text-navy-300 text-[10px] font-medium tracking-widest uppercase">
                            Intelligence Engine
                        </p>
                    </div>
                )}
            </div>

            {/* Navigation */}
            <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-0.5">
                {menuItems.map((item) => {
                    const showSection = item.section && item.section !== lastSection;
                    if (item.section) lastSection = item.section;

                    return (
                        <React.Fragment key={item.href}>
                            {showSection && !collapsed && (
                                <div className="pt-5 pb-2 px-3 first:pt-0">
                                    <span className="text-[10px] font-semibold tracking-[0.15em] text-slate-400/50 uppercase">
                                        {item.section}
                                    </span>
                                </div>
                            )}
                            {showSection && collapsed && <div className="pt-3" />}
                            <Link
                                key={item.name}
                                href={item.href}
                                className={cn(
                                    "group flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200",
                                    isActive(item.href)
                                        ? "bg-teal-500/15 text-teal-400 shadow-sm"
                                        : "text-slate-300/70 hover:bg-white/5 hover:text-white",
                                    collapsed ? "justify-center" : ""
                                )}
                                title={collapsed ? item.name : undefined}
                            >
                                <item.icon
                                    className={cn(
                                        "w-[18px] h-[18px] flex-shrink-0 transition-colors",
                                        isActive(item.href)
                                            ? "text-teal-400"
                                            : "text-slate-400/60 group-hover:text-white"
                                    )}
                                />
                                {!collapsed && (
                                    <>
                                        <span className="flex-1 text-[13px]">{item.name}</span>
                                        {item.badge && (
                                            <span className="bg-teal-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                                                {item.badge}
                                            </span>
                                        )}
                                    </>
                                )}
                                {collapsed && item.badge && (
                                    <span className="absolute top-1 right-1 w-2 h-2 bg-teal-500 rounded-full" />
                                )}
                            </Link>
                        </React.Fragment>
                    );
                })}
            </nav>

            {/* Collapse Toggle */}
            <div className="px-3 py-3 border-t border-white/10 flex-shrink-0">
                <button
                    onClick={() => setCollapsed(!collapsed)}
                    className="w-full flex items-center justify-center gap-2 py-2 rounded-lg text-slate-400/60
                               hover:bg-white/5 hover:text-white transition-all duration-200 cursor-pointer"
                >
                    {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
                    {!collapsed && <span className="text-[12px] font-medium">Collapse</span>}
                </button>
            </div>
        </aside>
    );
}
