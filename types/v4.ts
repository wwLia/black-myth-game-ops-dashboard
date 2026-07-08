export type V4ProjectId = "wukong" | "zhongkui";

export type V4DisplayMode = "dark" | "light";

export type V4Tone =
  | "accent"
  | "jade"
  | "gold"
  | "red"
  | "amber"
  | "cyan"
  | "purple"
  | "slate"
  | "disabled";

export type V4SourceType = "real" | "derived" | "mock" | "future" | "public";
export type V4SignalCategory = "market" | "tech" | "community" | "policy" | "publishing" | "content" | "risk";
export type V4Sentiment = "positive" | "neutral" | "negative";
export type V4Severity = "high" | "medium" | "low";
export type V4Priority = "high" | "medium" | "low";
export type V4IssueStatus = "pending" | "assigned" | "validating" | "processing" | "responded" | "watching" | "closed" | "review";
export type V4OwnerStatus = "on_track" | "at_risk" | "pending" | "blocked";
export type V4PlayerSegmentId = "early_churn_risk" | "deep_experience_issue" | "initial_positive" | "core_advocate";
export type V4QuadrantId = V4PlayerSegmentId | "future";

export type V4NavKey =
  | "dashboard"
  | "project"
  | "analytics"
  | "issues"
  | "actions"
  | "release"
  | "signals"
  | "content"
  | "feedback"
  | "owners"
  | "report"
  | "settings";

export type V4WorkflowKey = "version" | "content" | "actions" | "dashboard" | "feedback" | "report";

export type V4WorkflowRouteId =
  | "dashboard"
  | "project-overview"
  | "data-analytics"
  | "player-feedback"
  | "issue-center"
  | "action-workbench"
  | "build-release"
  | "external-signals"
  | "content-management"
  | "team-owners"
  | "report-center"
  | "settings";

export type V4ActionStatus = "pending_validation" | "assigned" | "in_progress" | "review_pending" | "closed";

export type V4TagType =
  | "source"
  | "category"
  | "priority"
  | "severity"
  | "status"
  | "workflow"
  | "ownerRole"
  | "sentiment"
  | "availability"
  | "projectStage";

export type V4TagDefinition = {
  type: V4TagType;
  key: string;
  label: string;
  tone: V4Tone;
  description: string;
};

export type V4NavItem = {
  key: V4NavKey;
  title: string;
  subtitle: string;
  icon: string;
  badge?: (project: V4ProjectConfig) => string | undefined;
  disabled?: (project: V4ProjectConfig) => string | undefined;
};

export type V4Theme = {
  accent: string;
  accentHover: string;
  accentSoft: string;
  accentBorder: string;
  secondary: string;
  chartPrimary: string;
  chartSecondary: string;
  chartDanger: string;
  projectGlow: string;
};

export type V4Option = {
  label: string;
  value: string;
  title?: string;
};

export type V4Kpi = {
  key: string;
  title: string;
  subtitle: string;
  value: string;
  change: string;
  tone: V4Tone;
  source: V4SourceType;
  routeKey: V4NavKey;
  sparkline: number[];
  chart?: "sparkline" | "gauge";
  disabledReason?: string;
  tooltip: string;
};

export type V4TrendPoint = {
  label: string;
  momentum: number;
  issues: number;
  solved: number;
};

export type V4DistributionPoint = {
  label: string;
  value: number;
  secondary?: number;
  rate?: number;
  source: V4SourceType;
};

export type V4Quadrant = {
  id: V4QuadrantId;
  title: string;
  subtitle: string;
  count: number;
  share: number;
  playtimeLabel: string;
  sentimentLabel: string;
  strategy: string;
  generatedOutput: string;
  topTopics: string[];
  ownerRole: string;
  action: string;
  source: V4SourceType;
  disabledReason?: string;
};

export type PlayerSegmentPoint = {
  id: string;
  label: string;
  topic: string;
  playtimeHours: number;
  sentimentScore: number;
  reviewCount: number;
  recommendRate: number;
  quadrant: V4PlayerSegmentId;
  polarity: V4Sentiment;
  priority: V4Priority;
  ownerRole: string;
  source: V4SourceType;
  action: string;
  description: string;
};

export type V4ScatterPoint = PlayerSegmentPoint;

export type V4Insight = {
  title: string;
  subtitle: string;
  action: string;
  tone: V4Tone;
  source: V4SourceType;
  routeKey: V4NavKey;
};

export type V4ActionSourceMeta = {
  reviewId?: string;
  authorType?: string;
  recommendation?: "推荐" | "不推荐" | "不可用";
  playtimeHours?: number;
  topic?: string;
  createdAt?: string;
  dataBoundary: string;
};

export type V4ActionRelatedRoutes = {
  issue?: string;
  insight?: string;
  feedback?: string;
  analytics?: string;
  report?: string;
  workflow: V4NavKey;
};

export type V4ActionItem = {
  id: string;
  projectId: V4ProjectId;
  finding: string;
  evidence: string;
  judgment: string;
  action: string;
  ownerRole: string;
  status: V4IssueStatus;
  actionStatus: V4ActionStatus;
  source: V4SourceType;
  sourceType: V4SourceType;
  routeKey: V4NavKey;
  workflowId: V4WorkflowRouteId;
  nextStep: string;
  nextAction: string;
  priority: V4Priority;
  severity: V4Severity;
  category: string;
  deadline: string;
  dueLabel: string;
  blocker: string;
  reviewResult: string;
  evidenceSource: string;
  sourceIssueId: string;
  sourceInsightId: string;
  sourceCommentId?: string;
  sourceCommentExcerpt: string;
  sourceReviewText: string;
  sourceReviewMeta: V4ActionSourceMeta;
  relatedRoutes: V4ActionRelatedRoutes;
  relatedIssueId?: string;
  relatedQuadrantId?: V4QuadrantId;
  relatedReportId?: string;
};

export type V4ReviewEvidence = {
  topic: string;
  reviewId: string;
  excerpt: string;
  reviewText: string;
  recommendation: "推荐" | "不推荐" | "不可用";
  playtimeHours?: number;
  createdAt?: string;
  source: V4SourceType;
  dataBoundary: string;
};

export type V4ReportItem = {
  id: string;
  title: string;
  summary: string;
  ownerRole: string;
  action: string;
  source: V4SourceType;
  kind: "change" | "risk" | "opportunity" | "action" | "review" | "boundary";
  status?: V4IssueStatus;
};

export type V4DataQualityNote = {
  title: string;
  detail: string;
  source: V4SourceType;
};

export type V4ExternalSignal = {
  id: string;
  title: string;
  source: string;
  time: string;
  category: V4SignalCategory;
  sentiment: V4Sentiment;
  sourceType: V4SourceType;
  impact: string;
  ownerRole: string;
  action: string;
  relatedWorkflow: V4NavKey;
};

export type V4TimelineItem = {
  id: string;
  date: string;
  title: string;
  subtitle: string;
  status: "done" | "active" | "pending" | "risk" | "future" | "disabled";
  source: V4SourceType;
  detail: string;
  ownerRole: string;
  disabledReason?: string;
};

export type V4Issue = {
  id: string;
  title: string;
  severity: V4Severity;
  priority: V4Priority;
  status: V4IssueStatus;
  owner: string;
  updatedAt: string;
  source: V4SourceType;
  type: string;
  evidence: string;
  action: string;
  detail: string;
  relatedWorkflow: V4NavKey;
  quadrantId?: V4QuadrantId;
  relatedChart?: string;
  nextStep?: string;
  relatedActionId?: string;
  disabledReason?: string;
};

export type V4Owner = {
  id: string;
  role: string;
  roleEn: string;
  tasks: number;
  progress: number;
  status: V4OwnerStatus;
  focus: string;
  responsibility: string;
  collaborators: string[];
};

export type V4ChecklistItem = {
  id: string;
  title: string;
  ownerRole: string;
  status: V4IssueStatus;
  source: V4SourceType;
  detail: string;
};

export type V4FeedbackItem = {
  id: string;
  topic: string;
  sentiment: V4Sentiment;
  summary: string;
  action: string;
  source: V4SourceType;
  date: string;
  reviewId?: string;
  recommendation?: "推荐" | "不推荐" | "不可用";
  playtimeHours?: number;
  quadrantId?: V4QuadrantId;
  dataBoundary?: string;
  relatedActionId?: string;
};

export type V4Workflow = {
  key: V4WorkflowKey;
  title: string;
  subtitle: string;
  description: string;
  icon: string;
  routeKey: V4NavKey;
  source: V4SourceType;
  disabledReason?: string;
  priority?: boolean;
};

export type V4LegendItem = {
  label: string;
  description: string;
  tone: V4Tone;
};

export type V4AnalyticsSet = {
  reviewTrend: V4TrendPoint[];
  topicDistribution: V4DistributionPoint[];
  issueDistribution: V4DistributionPoint[];
  sentimentDistribution: V4DistributionPoint[];
  playtimeDistribution: V4DistributionPoint[];
  quadrants: V4Quadrant[];
  scatterPoints: V4ScatterPoint[];
  qualityNotes: V4DataQualityNote[];
};

export type V4WukongDataSeed = {
  updatedAt: string;
  detailReviewCount: number;
  totalReviews: number;
  recommendedReviews: number;
  notRecommendedReviews: number;
  recommendRate: number;
  avgPlaytimeHours: number;
  reviewTrend: V4TrendPoint[];
  topicDistribution: V4DistributionPoint[];
  issueDistribution: V4DistributionPoint[];
  sentimentDistribution: V4DistributionPoint[];
  playtimeDistribution: V4DistributionPoint[];
  scatterPoints: V4ScatterPoint[];
  reviewEvidence: V4ReviewEvidence[];
  issues: V4Issue[];
  feedback: V4FeedbackItem[];
};

export type V4ProjectConfig = {
  id: V4ProjectId;
  displayName: string;
  displayNameCn: string;
  lifecycle: "launched" | "pre_release";
  phase: string;
  phaseCn: string;
  version: string;
  platform: string;
  healthStatus: string;
  healthStatusCn: string;
  statusMetricLabel: string;
  statusMetricTitle: string;
  statusMetricValue: string;
  overviewImage: string;
  theme: V4Theme;
  phaseOptions: V4Option[];
  viewFocus: string;
  boundaryNote: string;
  disabledModules: Record<string, string>;
  kpis: V4Kpi[];
  trends: V4TrendPoint[];
  analytics: V4AnalyticsSet;
  insights: V4Insight[];
  actions: V4ActionItem[];
  reports: V4ReportItem[];
  signals: V4ExternalSignal[];
  timeline: V4TimelineItem[];
  issues: V4Issue[];
  owners: V4Owner[];
  workflows: V4Workflow[];
  checklist: V4ChecklistItem[];
  feedback: V4FeedbackItem[];
};
