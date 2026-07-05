import type { SourceType } from "@/types/dashboard";
import type { Brief } from "@/types/brief";
import type { Issue, IssueStatus, TeamOwner } from "@/types/issue";

export type ActionRecommendation = {
  id: string;
  title: string;
  owner: TeamOwner;
  priority: "低" | "中" | "高";
  status: IssueStatus;
  expectedOutput: string;
  sourceType: SourceType;
};

export type DecisionBriefItem = {
  id: string;
  index: number;
  category: string;
  fact: string;
  judgment: string;
  suggestedAction: string;
  ownerTeam: TeamOwner;
  priority: "低" | "中" | "高";
  status: IssueStatus;
  expectedOutput: string;
  sourceType: SourceType;
};

export type DecisionBrief = {
  judgments: DecisionBriefItem[];
  escalationWarning: string;
  monitoringSignal: string;
  publishingOpportunity: string;
  sampleConfidence: string;
  sourceType: SourceType;
};

export type TeamTaskSummary = {
  team: TeamOwner;
  pendingCount: number;
  processingCount: number;
  highRiskCount: number;
  majorIssueType: string;
  suggestedAction: string;
  issues: Issue[];
};

export type ProjectEvent = {
  id: string;
  time: string;
  type:
    | "游戏上线"
    | "补丁发布"
    | "FAQ 发布"
    | "社区回应"
    | "媒体报道"
    | "KOL 爆点"
    | "社区争议"
    | "问题进入复盘"
    | "问题关闭"
    | "持续观察";
  relatedIssue: string;
  team: TeamOwner;
  impactMetric: string;
  sourceType: SourceType;
};

export type ReviewOutput = {
  newIssues: number;
  closedIssues: number;
  monitoringIssues: number;
  highRiskTopicChanges: string[];
  generatedFaqs: Brief[];
  generatedBriefs: Brief[];
  versionVerificationIssues: Issue[];
  crossTeamSyncItems: string[];
  sourceType: SourceType;
};

export type DataCatalogItem = {
  metricName: string;
  dataSource: string;
  dataType: SourceType;
  calculationMethod: string;
  usableForConclusion: string;
  limitation: string;
  futureIntegration: string;
};

export type DataQualitySummary = {
  filteredSampleSize: number;
  validTextReviews: number;
  emptyReviewCount: number;
  analyzableTextRatio: number;
  duplicateUserRatio: number | null;
  ruleConfidence: "低" | "中" | "高";
  suitability: string;
  warnings: string[];
  sourceType: SourceType;
};

export type RoleView =
  | "全部视角"
  | "发行负责人"
  | "社区运营"
  | "项目管理"
  | "策划"
  | "技术"
  | "客服"
  | "商务 / 代理商";
