/**
 * TATVA — TimelineSlider component.
 *
 * A range slider showing how relationships evolve over time.
 * Supports play/pause animation, date range selection, event markers.
 */

"use client";

import React, { useState, useCallback, useEffect, useRef } from "react";
import { Play, Pause, SkipBack, SkipForward, Calendar } from "lucide-react";

interface TimelineSliderProps {
  startDate: string; // ISO date string
  endDate: string;
  currentDate: string;
  onDateChange: (date: string) => void;
  eventDates?: string[]; // dates that have events
  isPlaying?: boolean;
  onPlayToggle?: () => void;
  playSpeed?: number; // ms between steps
}

function dateToValue(date: string, start: string, end: string): number {
  const s = new Date(start).getTime();
  const e = new Date(end).getTime();
  const d = new Date(date).getTime();
  if (e === s) return 0;
  return ((d - s) / (e - s)) * 100;
}

function valueToDate(value: number, start: string, end: string): string {
  const s = new Date(start).getTime();
  const e = new Date(end).getTime();
  const d = new Date(s + (value / 100) * (e - s));
  return d.toISOString().split("T")[0];
}

function formatDate(date: string): string {
  return new Date(date).toLocaleDateString("en-IN", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function TimelineSlider({
  startDate,
  endDate,
  currentDate,
  onDateChange,
  eventDates = [],
  isPlaying = false,
  onPlayToggle,
  playSpeed = 500,
}: TimelineSliderProps) {
  const [playing, setPlaying] = useState(isPlaying);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const currentValue = dateToValue(currentDate, startDate, endDate);

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newDate = valueToDate(Number(e.target.value), startDate, endDate);
    onDateChange(newDate);
  };

  const togglePlay = useCallback(() => {
    setPlaying((prev) => !prev);
    onPlayToggle?.();
  }, [onPlayToggle]);

  const stepForward = useCallback(() => {
    const newValue = Math.min(currentValue + 2, 100);
    onDateChange(valueToDate(newValue, startDate, endDate));
  }, [currentValue, startDate, endDate, onDateChange]);

  const stepBack = useCallback(() => {
    const newValue = Math.max(currentValue - 2, 0);
    onDateChange(valueToDate(newValue, startDate, endDate));
  }, [currentValue, startDate, endDate, onDateChange]);

  const resetToStart = useCallback(() => {
    onDateChange(startDate);
    setPlaying(false);
  }, [startDate, onDateChange]);

  // Auto-play animation
  useEffect(() => {
    if (playing) {
      let currentVal = currentValue;
      intervalRef.current = setInterval(() => {
        currentVal = Math.min(currentVal + 1, 100);
        if (currentVal >= 100) {
          setPlaying(false);
          if (intervalRef.current) clearInterval(intervalRef.current);
          return;
        }
        onDateChange(valueToDate(currentVal, startDate, endDate));
      }, playSpeed);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, playSpeed, startDate, endDate]);

  // Event marker positions
  const eventMarkers = eventDates.map((date) => ({
    date,
    position: dateToValue(date, startDate, endDate),
  }));

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4 shadow-sm" data-testid="timeline-slider">
      {/* Date Range Label */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-teal-500" />
          <span className="text-sm font-bold text-slate-700 dark:text-slate-200">Temporal View</span>
        </div>
        <span className="text-xs font-bold text-teal-500 dark:text-teal-400" data-testid="current-date-display">
          {formatDate(currentDate)}
        </span>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-2 mb-3">
        <button onClick={resetToStart} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700" aria-label="Reset to start" data-testid="reset-btn">
          <SkipBack className="w-4 h-4" />
        </button>
        <button onClick={stepBack} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700" aria-label="Step back" data-testid="step-back-btn">
          <SkipBack className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={togglePlay}
          className="p-2 rounded-lg bg-teal-500 text-white hover:bg-teal-700"
          aria-label={playing ? "Pause" : "Play"}
          data-testid="play-pause-btn"
        >
          {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
        </button>
        <button onClick={stepForward} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700" aria-label="Step forward" data-testid="step-forward-btn">
          <SkipForward className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Slider Track with Event Markers */}
      <div className="relative">
        <input
          type="range"
          min="0"
          max="100"
          step="0.5"
          value={currentValue}
          onChange={handleSliderChange}
          className="w-full h-2 bg-slate-200 dark:bg-slate-600 rounded-lg appearance-none cursor-pointer accent-teal-500"
          aria-label="Timeline position"
          data-testid="timeline-range"
        />
        {/* Event markers */}
        <div className="absolute top-0 left-0 w-full h-2 pointer-events-none">
          {eventMarkers.map((marker, idx) => (
            <div
              key={idx}
              className="absolute top-0 w-1.5 h-4 bg-amber-500 rounded-full -translate-y-1"
              style={{ left: `${marker.position}%` }}
              title={formatDate(marker.date)}
              data-testid={`event-marker-${idx}`}
            />
          ))}
        </div>
      </div>

      {/* Date Range Labels */}
      <div className="flex justify-between mt-1.5">
        <span className="text-[10px] text-slate-400" data-testid="start-date-label">{formatDate(startDate)}</span>
        <span className="text-[10px] text-slate-400" data-testid="end-date-label">{formatDate(endDate)}</span>
      </div>
    </div>
  );
}

export default TimelineSlider;
