import type { SituationOverviewData } from "@/lib/analytics/calculateKpis";
import type { DataBoundary } from "@/lib/analytics/calculateThemes";
import { MetricCard } from "@/components/shared/MetricCard";
import { SemanticTag } from "@/components/shared/SemanticTag";
import { SectionCard } from "@/components/shared/SectionCard";

type SituationOverviewProps = {
  data: SituationOverviewData;
  boundary: DataBoundary;
};

export function SituationOverview({ data, boundary }: SituationOverviewProps) {
  return (
    <SectionCard
      title="项目态势总览"
      subtitle="将真实评论样本态势与 Mock 行动状态分开展示，避免把流程演示混入真实结论。"
      sourceType="derived"
    >
      <div className="grid gap-5 xl:grid-cols-[1fr_1.2fr]">
        <div>
          <div className="mb-3 flex items-center justify-between gap-3">
            <h3 className="text-sm font-semibold text-cyan-100">数据态势</h3>
            <span className="text-xs text-slate-500">{boundary.dateRange}</span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
            {data.dataMetrics.map((metric) => (
              <MetricCard key={metric.id} {...metric} />
            ))}
          </div>
        </div>

        <div>
          <div className="mb-3 flex items-center justify-between gap-3">
            <h3 className="text-sm font-semibold text-cyan-100">行动状态</h3>
            <SemanticTag kind="source" value="mock">Mock 流程状态 / 内部系统未来接入</SemanticTag>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-4">
            {data.actionMetrics.map((metric) => (
              <MetricCard key={metric.id} {...metric} />
            ))}
          </div>
        </div>
      </div>
    </SectionCard>
  );
}
