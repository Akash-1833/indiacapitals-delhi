"use client";

import { Clock } from "lucide-react";

export interface TimelineEvent {
  id: string;
  date: string;
  title: string;
  description?: string;
  type: "creation" | "update" | "relationship" | "alert" | "event";
}

interface EntityTimelineProps {
  events: TimelineEvent[];
}

const TYPE_COLORS: Record<string, string> = {
  creation: "bg-emerald-500",
  update: "bg-blue-500",
  relationship: "bg-teal-500",
  alert: "bg-amber-500",
  event: "bg-purple-500",
};

const TYPE_LABELS: Record<string, string> = {
  creation: "Created",
  update: "Updated",
  relationship: "New Relation",
  alert: "Alert",
  event: "Event",
};

/**
 * EntityTimeline — Vertical timeline of events for an entity.
 */
export function EntityTimeline({ events }: EntityTimelineProps) {
  if (!events || events.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 py-6 text-slate-400" data-testid="no-timeline">
        <Clock className="w-8 h-8" />
        <span className="text-xs">No timeline events</span>
      </div>
    );
  }

  return (
    <div className="space-y-2" data-testid="entity-timeline">
      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
        Timeline ({events.length})
      </span>
      <div className="relative pl-4">
        {/* Vertical line */}
        <div className="absolute left-[7px] top-0 bottom-0 w-px bg-slate-200 dark:bg-slate-700" />

        <ul className="space-y-3">
          {events.map((event) => (
            <li key={event.id} className="relative flex items-start gap-3">
              {/* Dot */}
              <div
                className={`w-3.5 h-3.5 rounded-full ${TYPE_COLORS[event.type] ?? "bg-slate-400"} border-2 border-white dark:border-slate-800 shrink-0 -ml-[7.5px] z-10`}
                data-testid="timeline-dot"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold text-slate-400">
                    {event.date}
                  </span>
                  <span
                    className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400"
                    data-testid="event-type-badge"
                  >
                    {TYPE_LABELS[event.type] ?? event.type}
                  </span>
                </div>
                <h4 className="text-xs font-medium text-slate-700 dark:text-slate-200 mt-0.5">
                  {event.title}
                </h4>
                {event.description && (
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                    {event.description}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
