"use client";

interface CredibilityGaugeProps {
  score: number;
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
}

/**
 * CredibilityGauge — Visual radial gauge for credibility scores (0.0–1.0).
 *
 * Color coding per copilot-instructions.md:
 * - ≥ 0.8 → green (high confidence)
 * - ≥ 0.5 → amber (moderate)
 * - < 0.5 → red (low confidence)
 * - < 0.3 → red + warning label
 */
export function CredibilityGauge({ score, size = "md", showLabel = true }: CredibilityGaugeProps) {
  const pct = Math.round(score * 100);
  const clampedScore = Math.max(0, Math.min(1, score));

  // Color
  const color =
    clampedScore >= 0.8
      ? "#10b981" // emerald-500
      : clampedScore >= 0.5
        ? "#f59e0b" // amber-500
        : "#ef4444"; // red-500

  const label =
    clampedScore >= 0.8
      ? "High"
      : clampedScore >= 0.5
        ? "Moderate"
        : clampedScore >= 0.3
          ? "Low"
          : "Very Low";

  // Size mapping
  const dims = size === "lg" ? 80 : size === "md" ? 56 : 40;
  const strokeWidth = size === "lg" ? 6 : size === "md" ? 4 : 3;
  const fontSize = size === "lg" ? "text-lg" : size === "md" ? "text-sm" : "text-[10px]";
  const labelSize = size === "lg" ? "text-xs" : size === "md" ? "text-[10px]" : "text-[8px]";

  // SVG circle calculations
  const radius = (dims - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - clampedScore * circumference;

  return (
    <div className="flex flex-col items-center gap-1" data-testid="credibility-gauge">
      <div className="relative" style={{ width: dims, height: dims }}>
        <svg
          width={dims}
          height={dims}
          className="-rotate-90"
          role="meter"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Credibility score: ${pct}%`}
        >
          {/* Background circle */}
          <circle
            cx={dims / 2}
            cy={dims / 2}
            r={radius}
            fill="none"
            stroke="#e2e8f0"
            strokeWidth={strokeWidth}
            className="dark:stroke-slate-700"
          />
          {/* Score arc */}
          <circle
            cx={dims / 2}
            cy={dims / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            data-testid="score-arc"
          />
        </svg>
        {/* Percentage text in center */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={`font-bold ${fontSize}`} style={{ color }} data-testid="score-text">
            {pct}%
          </span>
        </div>
      </div>
      {showLabel && (
        <span className={`font-medium ${labelSize}`} style={{ color }} data-testid="score-label">
          {label}
        </span>
      )}
      {clampedScore < 0.3 && (
        <span
          className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400"
          data-testid="low-credibility-warning"
        >
          ⚠ Low Confidence
        </span>
      )}
    </div>
  );
}
