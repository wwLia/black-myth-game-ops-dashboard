import { calculateDataQuality } from "@/lib/analytics/calculateDataQuality";
import { calculateSituationOverview } from "@/lib/analytics/calculateKpis";
import {
  calculateDataBoundary,
  calculatePlaytimeDistribution,
  calculateTopicDistribution,
} from "@/lib/analytics/calculateThemes";
import { filterReviews } from "@/lib/filters/filterReviews";
import { filterBriefsForRole, filterSignalsForRole, issueMatchesRole, sortIssuesForRole, sortTeamsForRole } from "@/lib/mappings/roleWorkspace";
import { dataCatalogItems } from "@/lib/mock/mockFutureIntegrations";
import { externalSignals } from "@/lib/mock/mockExternalSignals";
import { gameProjects } from "@/lib/mock/mockProjects";
import { deriveBriefs, deriveDecisionBrief } from "@/lib/workflow/deriveActions";
import { deriveIssues } from "@/lib/workflow/deriveIssues";
import { deriveOwners } from "@/lib/workflow/deriveOwners";
import { deriveReviewOutput } from "@/lib/workflow/deriveReviewOutputs";
import type { Brief } from "@/types/brief";
import type { DashboardFilters, DashboardViewData } from "@/types/dashboard";
import type { IssueStatus, RiskTag, TeamOwner } from "@/types/issue";
import type { ExternalSignal, GameProjectId } from "@/types/project";
import type { RoleView } from "@/types/workflow";

export const ALL_WORKFLOW_FILTER = "全部" as const;

export type WorkflowFilterValue = typeof ALL_WORKFLOW_FILTER;

export type CommandCenterModelInput = {
  dashboardData: DashboardViewData;
  filters: DashboardFilters;
  activeProjectId: GameProjectId;
  activeRole: RoleView;
  selectedTeams?: TeamOwner[];
  activeRisk?: RiskTag | WorkflowFilterValue;
  selectedIssueStatus?: IssueStatus | WorkflowFilterValue;
  generatedBriefSignalIds?: string[];
};

export function prepareCommandCenterModel({
  dashboardData,
  filters,
  activeProjectId,
  activeRole,
  selectedTeams = [],
  activeRisk = ALL_WORKFLOW_FILTER,
  selectedIssueStatus = ALL_WORKFLOW_FILTER,
  generatedBriefSignalIds = [],
}: CommandCenterModelInput) {
  const activeProject = gameProjects.find((project) => project.id === activeProjectId) ?? gameProjects[0];
  const isLaunchedProject = activeProject.lifecycle === "launched";
  const filteredReviews = filterReviews(dashboardData.allReviews, filters);
  const projectReviews = isLaunchedProject ? filteredReviews : [];
  const boundary = calculateDataBoundary(isLaunchedProject ? dashboardData.allReviews : [], projectReviews, filters);
  const issues = deriveIssues(projectReviews);
  const roleMatchedIssues =
    !isLaunchedProject
      ? []
      : activeRole === "全部视角"
        ? issues
        : issues.filter((issue) => issueMatchesRole(issue, activeRole));
  const roleIssues = sortIssuesForRole(roleMatchedIssues.length ? roleMatchedIssues : issues, activeRole);
  const visibleIssues = roleIssues.filter((issue) => {
    const matchesTeam =
      selectedTeams.length === 0 ||
      selectedTeams.some((team) => issue.owner === team || issue.collaborators.includes(team));
    const matchesRisk = activeRisk === ALL_WORKFLOW_FILTER || issue.riskTags.includes(activeRisk);
    const matchesStatus = selectedIssueStatus === ALL_WORKFLOW_FILTER || issue.status === selectedIssueStatus;

    return matchesTeam && matchesRisk && matchesStatus;
  });
  const projectSignals = externalSignals.filter((signal) => signal.related_project === activeProject.id);
  const roleSignals = filterSignalsForRole(projectSignals, activeRole);
  const situationOverview = calculateSituationOverview(projectReviews, roleIssues, boundary);
  const decisionBrief = deriveDecisionBrief(projectReviews, roleIssues);
  const ownerSummaries = sortTeamsForRole(deriveOwners(roleIssues), activeRole);
  const signalBriefs = buildSignalBriefs(projectSignals, generatedBriefSignalIds);
  const baseBriefs = deriveBriefs(projectReviews, roleIssues);
  const briefs = filterBriefsForRole([...baseBriefs, ...signalBriefs], activeRole);
  const reviewOutput = deriveReviewOutput(roleIssues, briefs);
  const dataQuality = calculateDataQuality(projectReviews, isLaunchedProject ? dashboardData.allReviews : []);
  const playtimeDistribution = calculatePlaytimeDistribution(projectReviews);
  const topicDistribution = calculateTopicDistribution(projectReviews);

  return {
    activeProject,
    isLaunchedProject,
    filteredReviews,
    projectReviews,
    boundary,
    issues,
    roleIssues,
    visibleIssues,
    projectSignals,
    roleSignals,
    situationOverview,
    decisionBrief,
    ownerSummaries,
    briefs,
    reviewOutput,
    dataQuality,
    playtimeDistribution,
    topicDistribution,
    dataCatalogItems,
  };
}

export function buildSignalBriefs(signals: ExternalSignal[], signalIds: string[]): Brief[] {
  return signals
    .filter((signal) => signalIds.includes(signal.signal_id))
    .map((signal): Brief => ({
      id: `signal-brief-${signal.signal_id}`,
      type: signal.signal_type.includes("KOL") ? "KOL 视频选题建议" : "媒体 Brief 摘要",
      topic: signal.title,
      evidence: `${signal.source} · ${signal.data_source_type} 外部信号示意。`,
      targetAudience: "发行、社区、商务 / 代理商协作团队",
      channel: signal.signal_type.includes("KOL") ? "KOL 视频" : "媒体 Brief",
      contentFormat: "外部信号摘要、建议动作、数据边界和后续验证路径",
      representativeReview: `非玩家评论：${signal.title}`,
      riskNote: "该 Brief 来自外部信号 Mock / Public Reference / Future Integration，不能替代内部数据结论。",
      owner: signal.related_team,
      nextAction: signal.suggested_action,
      sourceType: signal.sourceType,
    }));
}
