"use client";

import { Power, ChevronRight, Bell } from "lucide-react";
import { usePathname } from "next/navigation";

const pageNames: Record<string, string> = {
    "/statistics": "Overview",
    "/hotspots": "Hotspot Heatmap",
    "/readiness": "Readiness Scores",
    "/flood-events": "Flood Events",
    "/alerts": "Alerts",
    "/flood-sim": "Flood Simulator",
    "/drainage": "Drainage Health",
    "/reports": "Reports",
    "/audit": "Audit Log",
    "/settings": "Settings",
    "/system-health": "System Health",
};

export function Header() {
    const pathname = usePathname();
    const pageName = pageNames[pathname] || "Dashboard";

    return (
        <div className="h-16 flex items-center justify-between px-8 bg-white border-b border-slate-100 flex-shrink-0">
            <div className="flex items-center gap-2 overflow-hidden">
                <span className="text-slate-800 font-bold text-sm whitespace-nowrap">JalDrishti</span>
                <ChevronRight className="w-4 h-4 text-slate-300" />
                <span className="text-slate-500 font-medium text-sm whitespace-nowrap">{pageName}</span>
            </div>

            <div className="flex items-center gap-2">
                <button
                    className="p-2.5 rounded-xl text-slate-400 hover:text-slate-800 hover:bg-slate-50 transition-all cursor-pointer relative"
                >
                    <Bell className="w-5 h-5" />
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
                </button>
                <button
                    onClick={() => alert("Logout clicked")}
                    className="p-2.5 rounded-xl text-slate-400 hover:text-slate-800 hover:bg-slate-50 transition-all cursor-pointer"
                >
                    <Power className="w-5 h-5" />
                </button>
            </div>
        </div>
    );
}
