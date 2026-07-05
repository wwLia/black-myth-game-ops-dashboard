import type { SourceType } from "@/types/dashboard";
import { cn } from "@/lib/utils";
import { getSourceTypeClassName } from "@/lib/mappings/tones";

export type DataSourceBadgeProps = {
  sourceType: SourceType;
  label?: string;
  className?: string;
};

const defaultLabel: Record<SourceType, string> = {
  real: "真实样本",
  derived: "分析推导",
  mock: "Mock 演示",
  future: "未来可接入",
};

export function DataSourceBadge({ sourceType, label, className }: DataSourceBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded border px-2 py-1 text-xs font-medium",
        "ops-badge",
        getSourceTypeClassName(sourceType),
        className,
      )}
    >
      {label ?? defaultLabel[sourceType]}
    </span>
  );
}
