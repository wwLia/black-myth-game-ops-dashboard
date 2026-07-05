import type { Brief } from "@/types/brief";
import type { Issue } from "@/types/issue";
import type { ReviewOutput } from "@/types/workflow";

export function deriveReviewOutput(issues: Issue[], briefs: Brief[]): ReviewOutput {
  const highRiskTopicChanges = issues
    .filter((issue) => issue.impactLevel === "高" || issue.riskLevel === "高")
    .slice(0, 3)
    .map((issue) => `${issue.topic}：建议进入下周期持续观察`);

  return {
    newIssues: issues.length,
    closedIssues: issues.filter((issue) => issue.status === "已关闭").length,
    monitoringIssues: issues.filter((issue) => issue.status === "持续观察" || issue.status === "进入复盘").length,
    highRiskTopicChanges: highRiskTopicChanges.length ? highRiskTopicChanges : ["暂无稳定高风险主题变化。"],
    generatedFaqs: briefs.filter((brief) => brief.type.includes("FAQ")),
    generatedBriefs: briefs.filter((brief) => brief.type.includes("Brief") || brief.type.includes("KOL") || brief.type.includes("UGC")),
    versionVerificationIssues: issues.filter((issue) => issue.entersVersionReview),
    crossTeamSyncItems: issues
      .filter((issue) => issue.collaborators.length >= 2 || issue.needsEscalation)
      .slice(0, 4)
      .map((issue) => `${issue.issue_id} ${issue.topic}：${issue.owner} 牵头，${issue.collaborators.join("、")}协同。`),
    sourceType: "mock",
  };
}
