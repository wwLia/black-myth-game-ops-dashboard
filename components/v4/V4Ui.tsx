"use client";

import type { ButtonHTMLAttributes, ReactNode, SelectHTMLAttributes } from "react";
import { forwardRef } from "react";
import { cn } from "@/lib/utils";
import { v4SourceTone, v4TagLabels, v4ToneLabels } from "@/lib/config/v4CommandHub";
import type { V4Option, V4SourceType, V4Tone } from "@/types/v4";
import { V4Icon } from "@/components/v4/V4Icon";

type GlassCardProps = {
  children: ReactNode;
  className?: string;
  interactive?: boolean;
  selected?: boolean;
  disabled?: boolean;
  tone?: V4Tone;
};

export const GlassCard = forwardRef<HTMLDivElement, GlassCardProps>(function GlassCard({ children, className, interactive, selected, disabled, tone = "accent" }, ref) {
  return (
    <div ref={ref} className={cn("v4-glass-card", interactive && "is-interactive", selected && "is-selected", disabled && "is-disabled", `v4-tone-${tone}`, className)}>
      {children}
    </div>
  );
});

type SelectControlProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  subtitle?: string;
  options: V4Option[];
};

export function SelectControl({ label, subtitle, options, className, ...props }: SelectControlProps) {
  return (
    <label className={cn("v4-select-control", className)}>
      <span className="v4-control-label">
        <strong>{label}</strong>
        {subtitle ? <small>{subtitle}</small> : null}
      </span>
      <select {...props}>
        {options.map((option) => (
          <option key={option.value} value={option.value} title={option.title}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

type IconButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  icon: string;
  label: string;
  badge?: string;
};

export function IconButton({ icon, label, badge, className, ...props }: IconButtonProps) {
  return (
    <button type="button" {...props} className={cn("v4-icon-button", className)} aria-label={label} title={label}>
      <V4Icon name={icon} className="v4-icon" />
      {badge ? <span className="v4-icon-badge">{badge}</span> : null}
    </button>
  );
}

type StatusChipProps = {
  children?: ReactNode;
  tone?: V4Tone;
  source?: V4SourceType;
  title?: string;
  disabled?: boolean;
  active?: boolean;
};

export function StatusChip({ children, tone, source, title, disabled, active }: StatusChipProps) {
  const nextTone = source ? v4SourceTone[source] : tone ?? "slate";
  const nextTitle = title ?? (source ? v4TagLabels.source[source] : v4ToneLabels[nextTone]);
  const label = children ?? (source ? v4TagLabels.source[source] : v4ToneLabels[nextTone]);

  return (
    <span className={cn("v4-status-chip", `v4-tone-${nextTone}`, disabled && "is-disabled", active && "is-active")} title={nextTitle}>
      {label}
    </span>
  );
}

type MiniSparklineProps = {
  data: number[];
  tone?: V4Tone;
  gauge?: boolean;
  value?: number;
};

export function MiniSparkline({ data, tone = "accent", gauge, value = 72 }: MiniSparklineProps) {
  if (gauge) {
    const clamped = Math.max(0, Math.min(100, value));
    const circumference = 2 * Math.PI * 16;
    const offset = circumference - (clamped / 100) * circumference;

    return (
      <svg className={cn("v4-gauge", `v4-tone-${tone}`)} viewBox="0 0 44 44" role="img" aria-label={`健康度 ${clamped}%`}>
        <circle className="v4-gauge-track" cx="22" cy="22" r="16" />
        <circle className="v4-gauge-value" cx="22" cy="22" r="16" strokeDasharray={circumference} strokeDashoffset={offset} />
        <text x="22" y="25" textAnchor="middle">{clamped}</text>
      </svg>
    );
  }

  const usable = data.length ? data : [0];
  const max = Math.max(...usable, 1);
  const min = Math.min(...usable, 0);
  const range = Math.max(1, max - min);
  const points = usable.map((item, index) => {
    const x = usable.length === 1 ? 40 : (index / (usable.length - 1)) * 78 + 1;
    const y = 34 - ((item - min) / range) * 28;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ");

  return (
    <svg className={cn("v4-sparkline", `v4-tone-${tone}`)} viewBox="0 0 82 38" role="img" aria-label="趋势线">
      <polyline points={points} />
    </svg>
  );
}
