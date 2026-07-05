import type { DataQualitySummary } from "@/types/workflow";
import { SemanticTag } from "@/components/shared/SemanticTag";

type DataQualityPanelProps = {
  quality: DataQualitySummary;
};

export function DataQualityPanel({ quality }: DataQualityPanelProps) {
  return (
    <div className="ops-card rounded-lg p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-white">数据质量提示</h3>
        <SemanticTag kind="evidence" value={quality.ruleConfidence}>{`规则置信度：${quality.ruleConfidence}`}</SemanticTag>
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-5">
        <QualityMetric label="当前筛选样本量" value={quality.filteredSampleSize.toLocaleString("zh-CN")} />
        <QualityMetric label="有效文本评论数" value={quality.validTextReviews.toLocaleString("zh-CN")} />
        <QualityMetric label="空评论数" value={quality.emptyReviewCount.toLocaleString("zh-CN")} />
        <QualityMetric label="可分析文本比例" value={`${(quality.analyzableTextRatio * 100).toFixed(1)}%`} />
        <QualityMetric label="重复用户比例" value={quality.duplicateUserRatio === null ? "无法计算" : `${(quality.duplicateUserRatio * 100).toFixed(1)}%`} />
      </div>
      <p className="mt-3 text-sm leading-6 text-cyan-100">{quality.suitability}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {quality.warnings.map((warning) => (
          <SemanticTag key={warning} kind={warning.includes("少于") || warning.includes("较低") ? "priority" : "category"} value={warning.includes("少于") || warning.includes("较低") ? "高优先级" : "待验证"}>
            {warning}
          </SemanticTag>
        ))}
      </div>
    </div>
  );
}

function QualityMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="ops-card-muted rounded-lg p-3">
      <p className="text-xs text-slate-500">{label}</p>
      <strong className="mt-2 block text-lg text-white">{value}</strong>
    </div>
  );
}
