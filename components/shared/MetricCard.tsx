import type { SourceType } from "@/types/dashboard";
import { DataSourceBadge } from "@/components/DataSourceBadge";
import { cn } from "@/lib/utils";

type MetricCardProps = {
  label: string;
  value: string;
  note: string;
  tone?: "cyan" | "green" | "amber" | "rose" | "purple" | "neutral";
  sourceType: SourceType;
};

const toneClassName: Record<NonNullable<MetricCardProps["tone"]>, string> = {
  cyan: "ops-kpi-card",
  green: "ops-kpi-card ops-kpi-green",
  amber: "ops-kpi-card ops-kpi-priority",
  rose: "ops-kpi-card ops-kpi-risk",
  purple: "ops-kpi-card ops-kpi-purple",
  neutral: "ops-kpi-card",
};

export function MetricCard({ label, value, note, tone = "cyan", sourceType }: MetricCardProps) {
  return (
    <article className={cn("rounded-lg border p-4 pt-5", toneClassName[tone])}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-slate-300">{label}</p>
        <DataSourceBadge sourceType={sourceType} className="text-[10px]" />
      </div>
      <strong className="mt-3 block text-3xl font-semibold tracking-normal text-white md:text-4xl">{value}</strong>
      <p className="mt-3 text-xs leading-5 text-slate-400">{note}</p>
    </article>
  );
}
