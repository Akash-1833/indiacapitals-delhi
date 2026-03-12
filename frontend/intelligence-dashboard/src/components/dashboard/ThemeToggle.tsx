"use client";

import React from "react";
import { Sun, Moon, Monitor } from "lucide-react";
import { useTheme, type Theme } from "@/hooks/useTheme";

interface ThemeToggleProps {
  /** Show the full 3-option selector (light/dark/system) vs simple toggle */
  variant?: "toggle" | "selector";
}

/**
 * ThemeToggle — Dark mode toggle component.
 * "toggle" variant: simple button that toggles light ↔ dark.
 * "selector" variant: 3 buttons for light / dark / system.
 */
export function ThemeToggle({ variant = "toggle" }: ThemeToggleProps) {
  const { theme, resolvedTheme, setTheme, toggleTheme, isDark } = useTheme();

  if (variant === "selector") {
    const options: { value: Theme; icon: React.ReactNode; label: string }[] = [
      { value: "light", icon: <Sun className="w-3.5 h-3.5" />, label: "Light" },
      { value: "dark", icon: <Moon className="w-3.5 h-3.5" />, label: "Dark" },
      { value: "system", icon: <Monitor className="w-3.5 h-3.5" />, label: "System" },
    ];

    return (
      <div
        className="flex items-center gap-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg p-0.5 border border-slate-200 dark:border-slate-700"
        role="radiogroup"
        aria-label="Theme selector"
        data-testid="theme-selector"
      >
        {options.map((opt) => (
          <button
            key={opt.value}
            onClick={() => setTheme(opt.value)}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-medium transition-colors ${
              theme === opt.value
                ? "bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100 shadow-sm"
                : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            }`}
            role="radio"
            aria-checked={theme === opt.value}
            aria-label={`${opt.label} theme`}
            data-testid={`theme-${opt.value}`}
          >
            {opt.icon}
            {opt.label}
          </button>
        ))}
      </div>
    );
  }

  // Simple toggle variant
  return (
    <button
      onClick={toggleTheme}
      className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      data-testid="theme-toggle"
    >
      {isDark ? (
        <Sun className="w-5 h-5 text-amber-400" />
      ) : (
        <Moon className="w-5 h-5 text-slate-600" />
      )}
    </button>
  );
}
