"use client";

import { Bell, Search, ChevronRight, Sun, Moon, Globe, User, Shield } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useDataContext } from "@/providers/DataContext";
import { useState } from "react";

const pageNames: Record<string, string> = {
    "/": "Intelligence Dashboard",
    "/graph-explorer": "Graph Explorer",
    "/ask-tatva": "Ask TATVA",
    "/domains": "Domains",
    "/alerts": "Alerts & Anomalies",
    "/sources": "Data Sources",
    "/reports": "Reports",
    "/audit": "Audit Log",
    "/watchlist": "Entity Watchlist",
    "/settings": "Settings",
    "/system-health": "System Health",
    "/search": "Search",
    "/geospatial": "Geospatial Intel",
    "/timeline": "Trends & Timeline",
};

export function Header() {
    const pathname = usePathname();
    const router = useRouter();
    const { mode, setMode } = useDataContext();
    const pageName = pageNames[pathname] || "TATVA";
    const [darkMode, setDarkMode] = useState(false);

    const toggleDarkMode = () => {
        setDarkMode(!darkMode);
        document.documentElement.classList.toggle("dark");
    };

    return (
        <div className="flex-shrink-0 bg-white dark:bg-navy-800 border-b border-slate-200 dark:border-navy-600">
            {/* Subtle tricolor accent at very top */}
            <div className="tricolor-bar" />

            <div className="h-14 flex items-center justify-between px-6">
                {/* Left: Breadcrumb */}
                <div className="flex items-center gap-2 overflow-hidden">
                    <span className="text-navy-700 dark:text-slate-100 font-bold text-sm whitespace-nowrap">TATVA</span>
                    <ChevronRight className="w-4 h-4 text-slate-300 dark:text-slate-500" />
                    <span className="text-slate-500 dark:text-slate-400 font-medium text-sm whitespace-nowrap">{pageName}</span>
                </div>

                {/* Center: Global Search */}
                <div className="hidden md:flex flex-1 max-w-xl mx-8">
                    <div className="relative w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Ask TATVA anything... (⌘K)"
                            className="w-full pl-10 pr-16 py-2 rounded-xl bg-slate-50 dark:bg-navy-900 border border-slate-200 dark:border-navy-600
                                       text-sm text-navy-700 dark:text-slate-200 placeholder:text-slate-400
                                       focus:outline-none focus:ring-2 focus:ring-teal-500/40 focus:border-teal-500/50
                                       transition-all duration-200"
                            onFocus={() => router.push("/ask-tatva")}
                            readOnly
                        />
                        <kbd className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-mono text-slate-400
                                        bg-white dark:bg-navy-700 border border-slate-200 dark:border-navy-600 px-1.5 py-0.5 rounded">
                            ⌘K
                        </kbd>
                    </div>
                </div>

                {/* Right: Actions */}
                <div className="flex items-center gap-1.5">
                    {/* Live/Mock Toggle */}
                    <div className="flex items-center gap-0.5 bg-slate-100 dark:bg-navy-900 rounded-lg p-0.5 mr-1">
                        <button
                            onClick={() => setMode("live")}
                            className={`px-2.5 py-1.5 rounded-md text-[10px] font-black transition-colors cursor-pointer ${
                                mode === "live"
                                    ? "bg-india-green-500 text-white"
                                    : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                            }`}
                            aria-label="Switch to live data"
                        >
                            🟢 LIVE
                        </button>
                        <button
                            onClick={() => setMode("mock")}
                            className={`px-2.5 py-1.5 rounded-md text-[10px] font-black transition-colors cursor-pointer ${
                                mode === "mock"
                                    ? "bg-navy-500 text-white"
                                    : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                            }`}
                            aria-label="Switch to mock data"
                        >
                            🔵 MOCK
                        </button>
                    </div>

                    {/* Language Toggle */}
                    <button
                        className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-navy-700 transition-colors cursor-pointer"
                        title="Language"
                        aria-label="Toggle language"
                    >
                        <Globe className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                    </button>

                    {/* Dark Mode Toggle */}
                    <button
                        onClick={toggleDarkMode}
                        className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-navy-700 transition-colors cursor-pointer"
                        title="Toggle theme"
                        aria-label="Toggle dark mode"
                    >
                        {darkMode ? (
                            <Sun className="w-4 h-4 text-teal-400" />
                        ) : (
                            <Moon className="w-4 h-4 text-slate-500" />
                        )}
                    </button>

                    {/* Notifications */}
                    <button
                        className="relative p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-navy-700 transition-colors cursor-pointer"
                        aria-label="Notifications"
                        onClick={() => router.push("/alerts")}
                    >
                        <Bell className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                        <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-teal-500 rounded-full animate-pulse" />
                    </button>

                    {/* Divider */}
                    <div className="w-px h-6 bg-slate-200 dark:bg-navy-600 mx-1" />

                    {/* User Profile */}
                    <div className="flex items-center gap-2 pl-1">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-teal-500 to-india-green-500 flex items-center justify-center">
                            <User className="w-4 h-4 text-white" />
                        </div>
                        <div className="hidden lg:block text-left">
                            <p className="text-[12px] font-semibold text-navy-700 dark:text-slate-200">Analyst</p>
                            <p className="text-[10px] text-slate-400 flex items-center gap-1">
                                <Shield className="w-2.5 h-2.5" /> Clearance L3
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
