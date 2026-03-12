"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";

/**
 * Mock ingestion activity data — 24h hourly breakdown.
 */
const INGESTION_DATA = [
  { hour: "00:00", articles: 18 },
  { hour: "02:00", articles: 12 },
  { hour: "04:00", articles: 8 },
  { hour: "06:00", articles: 34 },
  { hour: "08:00", articles: 78 },
  { hour: "10:00", articles: 142 },
  { hour: "12:00", articles: 156 },
  { hour: "14:00", articles: 134 },
  { hour: "16:00", articles: 98 },
  { hour: "18:00", articles: 112 },
  { hour: "20:00", articles: 89 },
  { hour: "22:00", articles: 45 },
];

/**
 * Mock entity growth data — last 7 days per domain.
 */
const ENTITY_GROWTH = [
  { day: "Mon", Geopolitics: 42, Economics: 38, Defense: 22, Technology: 55, Climate: 12, Society: 28 },
  { day: "Tue", Geopolitics: 38, Economics: 29, Defense: 18, Technology: 48, Climate: 15, Society: 31 },
  { day: "Wed", Geopolitics: 55, Economics: 41, Defense: 32, Technology: 62, Climate: 9, Society: 25 },
  { day: "Thu", Geopolitics: 47, Economics: 35, Defense: 28, Technology: 71, Climate: 18, Society: 33 },
  { day: "Fri", Geopolitics: 62, Economics: 44, Defense: 35, Technology: 58, Climate: 14, Society: 29 },
  { day: "Sat", Geopolitics: 35, Economics: 22, Defense: 15, Technology: 41, Climate: 8, Society: 19 },
  { day: "Sun", Geopolitics: 28, Economics: 18, Defense: 12, Technology: 35, Climate: 6, Society: 15 },
];

/** Indian tricolor-inspired domain chart colors */
const DOMAIN_CHART_COLORS: Record<string, string> = {
  Geopolitics: "#000080",  // Navy
  Economics: "#138808",    // India green
  Defense: "#FF9933",      // Saffron
  Technology: "#6366F1",   // Indigo
  Climate: "#059669",      // Emerald
  Society: "#D97706",      // Amber
};

const tooltipStyle = {
  backgroundColor: "#1E2A4A",
  border: "1px solid #1E3A5F",
  borderRadius: "10px",
  color: "#f1f5f9",
  fontSize: "12px",
  boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
};

/**
 * IngestionChart — Area chart showing 24h document ingestion with saffron gradient.
 */
export function IngestionChart() {
  return (
    <div className="sl-card p-5 dark:bg-navy-800 dark:border-navy-600">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold text-navy-700 dark:text-slate-300 uppercase tracking-wider">
          Ingestion Activity (24h)
        </h3>
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-teal-500" />
          <span className="text-[11px] text-slate-400">Articles</span>
        </div>
      </div>
      <div className="h-52">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={INGESTION_DATA} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="gradientSaffron" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FF9933" stopOpacity={0.3} />
                <stop offset="100%" stopColor="#FF9933" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
            <XAxis dataKey="hour" tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={tooltipStyle} />
            <Area
              type="monotone"
              dataKey="articles"
              stroke="#FF9933"
              strokeWidth={2.5}
              fill="url(#gradientSaffron)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

/**
 * EntityGrowthChart — Stacked bar chart with tricolor-inspired domain colors.
 */
export function EntityGrowthChart() {
  return (
    <div className="sl-card p-5 dark:bg-navy-800 dark:border-navy-600">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold text-navy-700 dark:text-slate-300 uppercase tracking-wider">
          Entity Growth (7 days)
        </h3>
        <div className="flex items-center gap-3 flex-wrap">
          {Object.entries(DOMAIN_CHART_COLORS).slice(0, 3).map(([name, color]) => (
            <div key={name} className="flex items-center gap-1">
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
              <span className="text-[10px] text-slate-400">{name}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="h-52">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={ENTITY_GROWTH}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
            <XAxis dataKey="day" tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={tooltipStyle} />
            {Object.keys(DOMAIN_CHART_COLORS).map((domain) => (
              <Bar
                key={domain}
                dataKey={domain}
                stackId="a"
                fill={DOMAIN_CHART_COLORS[domain]}
                radius={domain === "Society" ? [3, 3, 0, 0] : [0, 0, 0, 0]}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

/**
 * TopEntitiesBar — Progress bars showing top entities by connection count.
 * Uses tricolor gradient progress bars.
 */
export function TopEntitiesBar() {
  const TOP_ENTITIES = [
    { name: "India", connections: 1832, max: 2000, color: "bg-teal-500" },
    { name: "China", connections: 1650, max: 2000, color: "bg-navy-500" },
    { name: "Narendra Modi", connections: 945, max: 2000, color: "bg-india-green-500" },
    { name: "Adani Group", connections: 567, max: 2000, color: "bg-teal-400" },
    { name: "DRDO", connections: 456, max: 2000, color: "bg-navy-400" },
  ];

  return (
    <div className="sl-card p-5 dark:bg-navy-800 dark:border-navy-600">
      <h3 className="text-sm font-bold text-navy-700 dark:text-slate-300 mb-4 uppercase tracking-wider">
        🏆 Top Entities by Connections
      </h3>
      <div className="space-y-3">
        {TOP_ENTITIES.map((entity, i) => (
          <div key={entity.name}>
            <div className="flex justify-between text-xs mb-1.5">
              <span className="font-semibold text-navy-700 dark:text-slate-300">
                {i + 1}. {entity.name}
              </span>
              <span className="text-slate-400 font-bold">{entity.connections.toLocaleString()}</span>
            </div>
            <div className="w-full bg-slate-100 dark:bg-navy-900 rounded-full h-2 overflow-hidden">
              <div
                className={`${entity.color} h-2 rounded-full transition-all duration-700`}
                style={{ width: `${(entity.connections / entity.max) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
