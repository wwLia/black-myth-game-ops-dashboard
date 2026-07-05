import type { SourceType } from "@/types/dashboard";
import type { Issue } from "@/types/issue";
import type { Review } from "@/types/dashboard";
import type { DataBoundary } from "@/lib/analytics/calculateThemes";
import { getDateRange, getTopNegativeTopic, isNegativeReview, formatNumber } from "@/lib/analytics/calculateThemes";

export type OverviewMetric = {
  id: string;
  label: string;
  value: string;
  note: string;
  tone: "cyan" | "green" | "amber" | "rose" | "purple" | "neutral";
  sourceType: SourceType;
};

export type SituationOverviewData = {
  dataMetrics: OverviewMetric[];
  actionMetrics: OverviewMetric[];
};

export function calculateSituationOverview(
  reviews: Review[],
  issues: Issue[],
  boundary: DataBoundary,
): SituationOverviewData {
  const total = reviews.length;
  const recommended = reviews.filter((review) => review.recommendationGroup === "推荐").length;
  const notRecommended = reviews.filter(isNegativeReview).length;
  const recommendRate = total ? `${((recommended / total) * 100).toFixed(1)}%` : "--";
  const highImpact = issues.filter((issue) => issue.impactLevel === "高").length;
  const assigned = issues.filter((issue) => issue.status !== "待验证").length;
  const processing = issues.filter((issue) => issue.status === "处理中" || issue.status === "验证中").length;
  const responded = issues.filter((issue) => issue.status === "已回应" || issue.status === "已关闭").length;
  const monitoring = issues.filter((issue) => issue.status === "持续观察" || issue.status === "进入复盘").length;
  const teams = new Set(issues.flatMap((issue) => [issue.owner, ...issue.collaborators]));

  return {
    dataMetrics: [
      {
        id: "valid-reviews",
        label: "有效评论数",
        value: formatNumber(total),
        note: "当前筛选范围内真实 Steam 评论样本",
        tone: "cyan",
        sourceType: "real",
      },
      {
        id: "recommend-rate",
        label: "推荐率",
        value: recommendRate,
        note: `${formatNumber(recommended)} 条推荐评论`,
        tone: "green",
        sourceType: "real",
      },
      {
        id: "not-recommended",
        label: "不推荐评论数",
        value: formatNumber(notRecommended),
        note: "负向 / 不推荐信号",
        tone: "rose",
        sourceType: "real",
      },
      {
        id: "top-negative-topic",
        label: "Top 负面主题",
        value: getTopNegativeTopic(reviews),
        note: "由负向评论主题统计得到",
        tone: "amber",
        sourceType: "derived",
      },
      {
        id: "date-range",
        label: "样本覆盖时间",
        value: getDateRange(reviews),
        note: "按评论发布日期计算",
        tone: "purple",
        sourceType: "real",
      },
    ],
    actionMetrics: [
      {
        id: "pending-issues",
        label: "待验证问题数",
        value: formatNumber(issues.filter((issue) => issue.status === "待验证").length),
        note: "Mock 流程状态 / 内部系统未来接入",
        tone: "amber",
        sourceType: "mock",
      },
      {
        id: "high-impact",
        label: "高影响问题数",
        value: formatNumber(highImpact),
        note: "规则推导影响等级",
        tone: "rose",
        sourceType: "derived",
      },
      {
        id: "assigned",
        label: "已分派问题数",
        value: formatNumber(assigned),
        note: "Mock 流程状态 / 内部系统未来接入",
        tone: "purple",
        sourceType: "mock",
      },
      {
        id: "processing",
        label: "处理中问题数",
        value: formatNumber(processing),
        note: "Mock 流程状态 / 内部系统未来接入",
        tone: "amber",
        sourceType: "mock",
      },
      {
        id: "responded",
        label: "已回应问题数",
        value: formatNumber(responded),
        note: "Mock 流程状态 / 内部系统未来接入",
        tone: "green",
        sourceType: "mock",
      },
      {
        id: "monitoring",
        label: "持续观察问题数",
        value: formatNumber(monitoring),
        note: "Mock 流程状态 / 内部系统未来接入",
        tone: "cyan",
        sourceType: "mock",
      },
      {
        id: "team-count",
        label: "涉及团队数",
        value: formatNumber(teams.size),
        note: "由问题单责任团队推导",
        tone: "cyan",
        sourceType: "derived",
      },
      {
        id: "current-scope",
        label: "当前筛选范围",
        value: `${formatNumber(boundary.filteredSamples)} 条`,
        note: boundary.filterText,
        tone: "neutral",
        sourceType: "derived",
      },
    ],
  };
}
