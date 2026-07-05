import type { Issue, RiskTag } from "@/types/issue";
import { getIssueTypeTone, getRiskTone, getSemanticToneClassName } from "@/lib/mappings/tones";

export function getRiskTagClassName(tag: RiskTag): string {
  return getSemanticToneClassName(getRiskTone(tag));
}

export function getIssueCardClassName(issue: Issue): string {
  const primaryRisk = issue.riskTags[0];
  const tone = primaryRisk ? getRiskTone(primaryRisk) : getIssueTypeTone(issue.type);
  const toneClassName = `issue-tone-${tone}`;

  if (issue.needsEscalation || issue.impactLevel === "高") {
    return `ops-issue-card is-high ${toneClassName}`;
  }

  if (issue.riskLevel === "高" || issue.riskTags.some((tag) => tag.includes("风险"))) {
    return `ops-issue-card is-risk ${toneClassName}`;
  }

  return `ops-issue-card ${toneClassName}`;
}

export function getPriorityClassName(priority: string): string {
  if (priority === "高") {
    return "ops-priority-high";
  }

  if (priority === "中") {
    return "ops-tone-warning";
  }

  return "ops-tone-neutral";
}
