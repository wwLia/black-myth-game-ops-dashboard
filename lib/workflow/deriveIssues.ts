import type { Review } from "@/types/dashboard";
import type { EvidenceStrength, ImpactLevel, Issue, IssueRisk, IssueStatus, IssueStatusLog, RiskTag } from "@/types/issue";
import { groupBy, isNegativeReview } from "@/lib/analytics/calculateThemes";
import {
  inferCollaborators,
  inferIssueType,
  inferOwner,
  inferSuggestedAction,
} from "@/lib/mappings/teamMappings";

const statusCycle: IssueStatus[] = ["待验证", "已分派", "验证中", "处理中", "已回应", "持续观察", "进入复盘"];

export function deriveIssues(reviews: Review[]): Issue[] {
  if (!reviews.length) {
    return [];
  }

  const negativeReviews = reviews.filter(isNegativeReview);
  const positiveReviews = reviews.filter((review) => !isNegativeReview(review));
  const issueCandidates = buildIssueCandidates(negativeReviews, positiveReviews.length ? positiveReviews : reviews);

  return issueCandidates
    .map(({ topic, topicReviews, opportunity }, index) => buildIssue(topic, topicReviews, index, opportunity))
    .sort((a, b) => levelRank(b.impactLevel) - levelRank(a.impactLevel) || b.reviewCount - a.reviewCount)
    .slice(0, 12)
    .map((issue, index) => ({
      ...issue,
      issue_id: `ISS-${String(index + 1).padStart(3, "0")}`,
    }));
}

function buildIssueCandidates(negativeReviews: Review[], positiveReviews: Review[]) {
  const negativeGroups = Array.from(groupBy(negativeReviews, (review) => review.topic || "其他反馈").entries()).map(
    ([topic, topicReviews]) => ({ topic, topicReviews, opportunity: false }),
  );

  const opportunityGroups = Array.from(groupBy(positiveReviews, (review) => review.topic || "其他反馈").entries())
    .sort((a, b) => b[1].length - a[1].length)
    .slice(0, 2)
    .map(([topic, topicReviews]) => ({ topic, topicReviews, opportunity: true }));

  const candidates = [...negativeGroups, ...opportunityGroups];
  return candidates.length ? candidates : [{ topic: "其他反馈", topicReviews: positiveReviews, opportunity: false }];
}

function buildIssue(topic: string, topicReviews: Review[], index: number, opportunity: boolean): Issue {
  const representativeReview = [...topicReviews].sort((a, b) => b.attentionScore - a.attentionScore)[0];
  const issueType = opportunity ? "内容素材机会" : inferIssueType(topic, topicReviews);
  const owner = inferOwner(issueType, topic);
  const collaborators = inferCollaborators(owner, issueType);
  const impactLevel = opportunity ? inferOpportunityImpact(topicReviews) : inferImpact(topicReviews);
  const evidenceStrength = inferEvidence(topicReviews.length, topicReviews.length);
  const riskLevel = opportunity ? "低" : inferRiskLevel(topicReviews, impactLevel);
  const status = statusCycle[index % statusCycle.length];
  const riskTags = opportunity ? inferOpportunityTags(topic) : inferRiskTags(topic, topicReviews);

  return {
    id: `issue-${slugify(topic)}-${index}`,
    issue_id: `ISS-${String(index + 1).padStart(3, "0")}`,
    title: opportunity ? `${topic}可沉淀为发行内容机会` : `${topic}反馈需要结构化验证`,
    topic,
    type: issueType,
    riskLevel,
    impactLevel,
    evidenceStrength,
    reviewCount: topicReviews.length,
    representativeReview,
    reviews: topicReviews,
    impactedSegment: topLabel(topicReviews.map((review) => review.userSegmentGroup)) ?? "未分层",
    owner,
    collaborators,
    suggestedAction: inferSuggestedAction(issueType, topic),
    status,
    dueDateMock: `Mock：T+${Math.min(7, index + 2)} 工作日`,
    lastUpdatedMock: `Mock：最近 ${index + 1} 天内更新`,
    noteMock: "Mock 流程备注：等待责任团队结合内部数据复核。",
    needsEscalation: impactLevel === "高" || riskTags.includes("退款风险") || riskTags.includes("传播风险"),
    suitableForExternalResponse: riskTags.includes("理解成本") || riskTags.includes("传播风险") || opportunity,
    entersVersionReview: impactLevel === "高" || topicReviews.some((review) => review.playtimeHours >= 10 && isNegativeReview(review)),
    riskTags,
    externalResponseSuggestion: opportunity
      ? "可在确认语境后转化为社区、KOL 或媒体内容素材。"
      : "建议先内部验证问题边界，再决定是否发布 FAQ、公告或开发者说明。",
    internalNoteMock: "Mock 内部备注：状态、截止时间和处理记录需未来接入真实任务系统。",
    statusLogMock: buildStatusLog(status, index),
    sourceType: "derived",
    workflowSourceType: "mock",
  };
}

function inferRiskTags(topic: string, reviews: Review[]): RiskTag[] {
  const text = `${topic} ${reviews.map((review) => review.content).join(" ")}`;
  const tags: RiskTag[] = [];

  if (/价格|购买|退款|值不值/.test(text)) {
    tags.push("退款风险");
  }

  if (/舆情|媒体|传播|争议|节奏/.test(text)) {
    tags.push("传播风险");
  }

  if (/剧情|文化|机制|引导|地图|理解/.test(text)) {
    tags.push("理解成本");
  }

  if (reviews.some((review) => review.playtimeHours >= 10 && isNegativeReview(review))) {
    tags.push("口碑风险");
  }

  if (!tags.length) {
    tags.push("体验风险");
  }

  return Array.from(new Set(tags));
}

function inferOpportunityTags(topic: string): RiskTag[] {
  if (/媒体|KOL|传播|社区/.test(topic)) {
    return ["传播机会"];
  }

  return ["内容机会"];
}

function inferImpact(reviews: Review[]): ImpactLevel {
  const highUrgency = reviews.filter((review) => review.urgencyGroup === "高").length;
  const deepNegative = reviews.filter((review) => review.playtimeHours >= 10 && isNegativeReview(review)).length;

  if (reviews.length >= 20 || highUrgency >= 3 || deepNegative >= 8) {
    return "高";
  }

  if (reviews.length >= 8 || highUrgency >= 1 || deepNegative >= 3) {
    return "中";
  }

  return "低";
}

function inferOpportunityImpact(reviews: Review[]): ImpactLevel {
  if (reviews.length >= 20) {
    return "高";
  }

  if (reviews.length >= 8) {
    return "中";
  }

  return "低";
}

function inferEvidence(count: number, total: number): EvidenceStrength {
  const share = total ? count / total : 0;

  if (count >= 20 || share >= 0.35) {
    return "高";
  }

  if (count >= 8 || share >= 0.18) {
    return "中";
  }

  return "低";
}

function inferRiskLevel(reviews: Review[], impact: ImpactLevel): IssueRisk {
  if (impact === "高") {
    return "高";
  }

  if (reviews.some((review) => review.urgencyGroup === "高") || reviews.length >= 8) {
    return "中";
  }

  return "低";
}

function buildStatusLog(status: IssueStatus, index: number): IssueStatusLog[] {
  const baseLog: IssueStatusLog[] = [
    {
      status: "待验证" as const,
      time: `Mock：D-${index + 2}`,
      note: "由评论主题聚合生成问题信号。",
      sourceType: "mock" as const,
    },
  ];

  if (status !== "待验证") {
    baseLog.push({
      status,
      time: `Mock：D-${index + 1}`,
      note: "前端流程演示状态，等待未来接入真实工单系统。",
      sourceType: "mock",
    });
  }

  return baseLog;
}

function topLabel(values: string[]): string | undefined {
  const counts = new Map<string, number>();
  values.forEach((value) => counts.set(value, (counts.get(value) ?? 0) + 1));
  return Array.from(counts.entries()).sort((a, b) => b[1] - a[1])[0]?.[0];
}

function slugify(value: string): string {
  return value.replace(/\s+/g, "-").replace(/[^\w\u4e00-\u9fa5-]/g, "").slice(0, 32) || "unknown";
}

function levelRank(level: ImpactLevel): number {
  return level === "高" ? 3 : level === "中" ? 2 : 1;
}
