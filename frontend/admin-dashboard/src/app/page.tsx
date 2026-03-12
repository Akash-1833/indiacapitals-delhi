"use client";

export const dynamic = "force-dynamic";

import dynamicImport from "next/dynamic";
import {
  AlertTriangle,
  Droplets,
  Gauge,
  Radio,
  MapPin,
  CloudRain,
  ChevronDown,
  Activity,
  ShieldCheck,
} from "lucide-react";
import { StatCard } from "@/components/dashboard/StatCard";
import { cn } from "@/lib/utils";
import { useState } from "react";

// Dynamic imports — reuse existing chart components (avoid SSR issues)
const TrafficAnalysis = dynamicImport(
  () => import("@/components/dashboard/TrafficAnalysis").then((mod) => mod.TrafficAnalysis),
  { ssr: false }
);
const DataDashboard = dynamicImport(
  () => import("@/components/dashboard/DataDashboard").then((mod) => mod.DataDashboard),
  { ssr: false }
);

export default function OverviewPage() {
  const [activeTab, setActiveTab] = useState("FLOOD OVERVIEW");
  const [selectedTime, setSelectedTime] = useState("24 hours");
  const [timeOpen, setTimeOpen] = useState(false);

  return (
    <div className="p-4 space-y-4 max-w-[1600px] mx-auto bg-slate-50/30 min-h-screen">
      {/* Top Header Controls */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex bg-white rounded-lg p-0.5 shadow-sm border border-slate-100">
          {["FLOOD OVERVIEW", "SENSOR STATUS", "RECENT ACTIVITY"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                "px-4 py-2 rounded-md text-[11px] font-black transition-all flex items-center gap-1.5",
                activeTab === tab
                  ? "bg-teal-500 text-white shadow-md shadow-teal-100"
                  : "text-slate-400 hover:text-slate-600 hover:bg-slate-50"
              )}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="relative">
          <button
            onClick={() => setTimeOpen(!timeOpen)}
            onBlur={() => setTimeout(() => setTimeOpen(false), 200)}
            className="flex items-center gap-6 px-4 py-2 bg-white border border-slate-200 rounded-lg text-[11px] font-black text-slate-700 shadow-sm transition-all hover:bg-slate-50 active:scale-95"
          >
            {selectedTime}
            <ChevronDown
              className={cn(
                "w-4 h-4 text-slate-300 transition-transform",
                timeOpen && "rotate-180"
              )}
            />
          </button>

          {timeOpen && (
            <div className="absolute top-full right-0 mt-2 w-32 bg-white rounded-lg shadow-xl border border-slate-100 p-1 z-50 animate-in fade-in slide-in-from-top-2">
              {["1 hour", "6 hours", "24 hours", "7 days"].map((time) => (
                <button
                  key={time}
                  onClick={() => {
                    setSelectedTime(time);
                    setTimeOpen(false);
                  }}
                  className="w-full text-left px-3 py-2 text-[11px] font-bold text-slate-600 hover:bg-slate-50 hover:text-teal-600 rounded-md transition-colors"
                >
                  {time}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* KPI Stat Cards — Row 1 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={MapPin} label="Total Wards" value="227" variant="teal" />
        <StatCard icon={AlertTriangle} label="Wards at High Risk" value="15" variant="orange" />
        <StatCard icon={Droplets} label="Active Flood Events" value="3" variant="red" />
        <StatCard icon={Radio} label="Sensors Online" value="142 / 156" variant="teal" />
      </div>

      {/* KPI Stat Cards — Row 2 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Gauge} label="Avg Readiness Score" value="67.3" variant="orange" />
        <StatCard icon={CloudRain} label="Rainfall (24h)" value="43 mm" variant="teal" />
        <StatCard icon={Activity} label="Active Alerts" value="7" variant="red" />
        <StatCard icon={ShieldCheck} label="Flood Hotspots" value="2,547" variant="teal" />
      </div>

      {/* Dynamic Tab Content */}
      <div className="min-h-[500px]">
        {activeTab === "FLOOD OVERVIEW" && <TrafficAnalysis />}
        {activeTab === "SENSOR STATUS" && (
          <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
            <Radio className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <h3 className="text-slate-600 text-lg font-bold mb-2">Sensor Network Dashboard</h3>
            <p className="text-slate-400 text-sm">
              Real-time sensor status, water level readings, and network health
              will be implemented in Tier 3.
            </p>
          </div>
        )}
        {activeTab === "RECENT ACTIVITY" && <DataDashboard />}
      </div>
    </div>
  );
}
