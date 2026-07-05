import type { Issue, TeamOwner } from "@/types/issue";
import type { TeamTaskSummary } from "@/types/workflow";
import { teamOwners } from "@/lib/mappings/teamMappings";
import { countBy } from "@/lib/analytics/calculateThemes";

export function deriveOwners(issues: Issue[]): TeamTaskSummary[] {
  return teamOwners.map((team) => {
    const teamIssues = issues.filter((issue) => issue.owner === team || issue.collaborators.includes(team));
    const issueTypes = countBy(teamIssues, (issue) => issue.type);
    const majorIssueType = Array.from(issueTypes.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "暂无问题";

    return {
      team,
      pendingCount: teamIssues.filter((issue) => issue.status === "待验证" || issue.status === "已分派").length,
      processingCount: teamIssues.filter((issue) => issue.status === "验证中" || issue.status === "处理中").length,
      highRiskCount: teamIssues.filter((issue) => issue.riskLevel === "高" || issue.impactLevel === "高").length,
      majorIssueType,
      suggestedAction: getTeamSuggestedAction(team, majorIssueType),
      issues: teamIssues,
    };
  });
}

function getTeamSuggestedAction(team: TeamOwner, majorIssueType: string): string {
  if (team === "技术") {
    return majorIssueType === "暂无问题" ? "等待新技术问题信号。" : "优先复核性能、配置、稳定性证据。";
  }

  if (team === "策划") {
    return "聚焦战斗、地图、机制和深度体验问题验证。";
  }

  if (team === "发行") {
    return "对齐风险口径，准备社区、媒体或 Brief 输出。";
  }

  if (team === "社区") {
    return "沉淀 FAQ、攻略和玩家沟通素材。";
  }

  if (team === "客服") {
    return "整理安装、退款和重复咨询话术。";
  }

  if (team === "项目管理") {
    return "跟踪责任团队、状态和复盘节点。";
  }

  return "筛选 KOL、媒体、代理商和 UGC 素材机会。";
}
