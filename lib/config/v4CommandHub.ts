import { workflowIdForRoute } from "@/lib/config/workflowRoutes";
import type { DashboardViewData, Review } from "@/types/dashboard";
import type {
  V4ActionItem,
  V4AnalyticsSet,
  V4DataQualityNote,
  V4ChecklistItem,
  V4DistributionPoint,
  V4ExternalSignal,
  V4FeedbackItem,
  V4Insight,
  V4Issue,
  V4IssueStatus,
  V4Kpi,
  V4LegendItem,
  V4NavItem,
  V4Option,
  V4Quadrant,
  V4ReportItem,
  V4Owner,
  V4OwnerStatus,
  V4PlayerSegmentId,
  V4Priority,
  V4ProjectConfig,
  V4ProjectId,
  V4ReviewEvidence,
  V4Sentiment,
  V4Severity,
  V4ScatterPoint,
  V4SignalCategory,
  V4SourceType,
  V4TimelineItem,
  V4Tone,
  V4TrendPoint,
  V4Workflow,
  V4WukongDataSeed,
} from "@/types/v4";

const WUKONG_LIVE_DAYS_AS_OF_2026_07_07 = "686 天";
const ZHONGKUI_RELEASE_COUNTDOWN = "还有 525 天";
const WUKONG_SOURCE_NAME = "阿里云天池 Black Myth: Wukong Steam launch review dataset";
const WUKONG_SOURCE_PLATFORM = "Steam";
const WUKONG_AGGREGATE_DATE_RANGE = "2024-08-19 至 2024-08-21";
const WUKONG_DETAIL_DATE_RANGE = "2024-08-20 至 2024-08-21";
const WUKONG_AGGREGATE_REVIEW_COUNT = 15869;
const WUKONG_DETAIL_REVIEW_COUNT = 2500;
const WUKONG_RECOMMENDED_COUNT = 13285;
const WUKONG_NOT_RECOMMENDED_COUNT = 2584;
const WUKONG_RECOMMEND_RATE = 83.72;
const WUKONG_AVG_PLAYTIME = 9.76;
const WUKONG_MEDIAN_PLAYTIME = 9.3;
const WUKONG_MAX_PLAYTIME = 127.2;
const WUKONG_SAMPLE_FIELDS = "review_id、user_id、platform、game、published_date、recommendation、is_recommended、playtime_hours、user_segment、content_clean、topic、sentiment、sentiment_score、attention_score、urgency、suggested_action";
const WUKONG_SOURCE_BOUNDARY = `${WUKONG_SOURCE_NAME}；平台 ${WUKONG_SOURCE_PLATFORM}；聚合统计覆盖 ${WUKONG_AGGREGATE_DATE_RANGE}，共 ${formatNumber(WUKONG_AGGREGATE_REVIEW_COUNT)} 条评论；可追溯明细样本 ${formatNumber(WUKONG_DETAIL_REVIEW_COUNT)} 条，覆盖 ${WUKONG_DETAIL_DATE_RANGE}；字段含 ${WUKONG_SAMPLE_FIELDS}。`;
const WUKONG_METHOD_BOUNDARY = "评论样本仅用于玩家反馈发现、证据追溯和方向性复核；不能直接推断销量、退款、留存、ROI 或全量玩家态度。";

export const v4WukongSampleProvenance = {
  sourceName: WUKONG_SOURCE_NAME,
  platform: WUKONG_SOURCE_PLATFORM,
  aggregateDateRange: WUKONG_AGGREGATE_DATE_RANGE,
  detailDateRange: WUKONG_DETAIL_DATE_RANGE,
  aggregateReviewCount: WUKONG_AGGREGATE_REVIEW_COUNT,
  detailReviewCount: WUKONG_DETAIL_REVIEW_COUNT,
  recommendedCount: WUKONG_RECOMMENDED_COUNT,
  notRecommendedCount: WUKONG_NOT_RECOMMENDED_COUNT,
  recommendRate: WUKONG_RECOMMEND_RATE,
  avgPlaytime: WUKONG_AVG_PLAYTIME,
  medianPlaytime: WUKONG_MEDIAN_PLAYTIME,
  maxPlaytime: WUKONG_MAX_PLAYTIME,
  fields: WUKONG_SAMPLE_FIELDS,
  sourceBoundary: WUKONG_SOURCE_BOUNDARY,
  methodBoundary: WUKONG_METHOD_BOUNDARY,
} as const;

export const v4ProjectOptions: V4Option[] = [
  { label: "黑神话：悟空", value: "wukong", title: "Black Myth: Wukong" },
  { label: "黑神话：钟馗", value: "zhongkui", title: "Black Myth: Zhongkui" },
];

export const v4TimeRangeOptions: V4Option[] = [
  { label: "全部时间", value: "all" },
  { label: "本月", value: "month" },
  { label: "本周", value: "week" },
  { label: "近 7 天", value: "7d" },
];

const wukongPhaseOptions: V4Option[] = [
  { label: "上线运营", value: "live-ops" },
  { label: "版本复盘", value: "version-review" },
  { label: "活动观察", value: "campaign-review" },
  { label: "补丁跟踪", value: "patch-tracking" },
];

const zhongkuiPhaseOptions: V4Option[] = [
  { label: "开发阶段", value: "development" },
  { label: "预发行准备", value: "pre-release" },
  { label: "里程碑复核", value: "milestone" },
  { label: "发行物料准备", value: "publishing-prep" },
];

export const v4NavItems: V4NavItem[] = [
  { key: "dashboard", title: "项目总览", subtitle: "Project Overview", icon: "layout" },
  { key: "signals", title: "外部信号", subtitle: "External Signals", icon: "radar" },
  { key: "analytics", title: "数据分析", subtitle: "Data Analytics", icon: "chart" },
  { key: "report", title: "管理层摘要", subtitle: "Executive Summary", icon: "clipboard" },
  {
    key: "issues",
    title: "问题与工单中心",
    subtitle: "Issue & Ticket Hub",
    icon: "alert",
    badge: (project) => String(project.issues.filter((issue) => !issue.disabledReason).length),
  },
  { key: "content", title: "商务与内容管理", subtitle: "Business & Content", icon: "file" },
  { key: "owners", title: "团队责任与复盘", subtitle: "Team & Review", icon: "users" },
  { key: "release", title: "版本时间线与复盘", subtitle: "Timeline & Review", icon: "package" },
  { key: "settings", title: "数据资产与方法说明", subtitle: "Data Assets & Method", icon: "settings" },
  { key: "project", title: "项目概览", subtitle: "Project Overview", icon: "box" },
  {
    key: "actions",
    title: "问题与工单中心",
    subtitle: "Issue & Ticket Hub",
    icon: "calendar",
    badge: (project) => String(project.actions.length),
  },
  {
    key: "feedback",
    title: "玩家反馈",
    subtitle: "Player Feedback",
    icon: "message",
    disabled: (project) => project.disabledModules.feedback,
  },
];

export const v4TagLabels = {
  source: {
    real: "真实样本",
    derived: "分析推导",
    mock: "Mock演示",
    future: "未来接入",
    public: "公开参考",
  } satisfies Record<V4SourceType, string>,
  category: {
    market: "市场",
    tech: "技术",
    community: "社区",
    policy: "规则",
    publishing: "发行",
    content: "内容",
    risk: "风险",
  } satisfies Record<V4SignalCategory, string>,
  sentiment: {
    positive: "正向",
    neutral: "中性",
    negative: "负向",
  } satisfies Record<V4Sentiment, string>,
  severity: {
    high: "高",
    medium: "中",
    low: "低",
  } satisfies Record<V4Severity, string>,
  priority: {
    high: "高优先级",
    medium: "中优先级",
    low: "低优先级",
  } satisfies Record<V4Priority, string>,
  status: {
    pending: "待验证",
    assigned: "已分派",
    validating: "验证中",
    processing: "处理中",
    responded: "已回应",
    watching: "持续观察",
    closed: "已关闭",
    review: "进入复盘",
  } satisfies Record<V4IssueStatus, string>,
  ownerStatus: {
    on_track: "正常推进",
    at_risk: "存在风险",
    pending: "待启动",
    blocked: "受阻",
  } satisfies Record<V4OwnerStatus, string>,
  timelineStatus: {
    done: "已完成",
    active: "进行中",
    pending: "待启动",
    risk: "有风险",
    future: "未来节点",
    disabled: "不可用",
  },
  lifecycle: {
    launched: "上线运营",
    pre_release: "预发行",
  },
};

export const v4ToneLabels: Record<V4Tone, string> = {
  accent: "当前重点",
  jade: "正向 / 真实样本",
  gold: "版本 / 健康",
  red: "风险 / 高优先级",
  amber: "待复核",
  cyan: "技术 / 未来接入",
  purple: "传播 / 分析推导",
  slate: "中性观察",
  disabled: "不可用",
};

export const v4SourceTone: Record<V4SourceType, V4Tone> = {
  real: "jade",
  derived: "purple",
  mock: "amber",
  future: "cyan",
  public: "slate",
};

export const v4LegendItems: V4LegendItem[] = [
  { label: v4TagLabels.source.real, description: `${WUKONG_SOURCE_NAME}；含聚合统计与可追溯明细样本。`, tone: "jade" },
  { label: v4TagLabels.source.derived, description: "由评论、主题、风险或规则推导。", tone: "purple" },
  { label: v4TagLabels.source.mock, description: "用于演示内部流程和状态，不作为真实结论。", tone: "amber" },
  { label: v4TagLabels.source.future, description: "需要未来接入 API、项目管理或内部系统。", tone: "cyan" },
  { label: "不可用", description: "当前项目生命周期不适用。", tone: "disabled" },
];

function kpi(
  key: string,
  title: string,
  subtitle: string,
  value: string,
  change: string,
  tone: V4Tone,
  source: V4SourceType,
  routeKey: V4Kpi["routeKey"],
  sparkline: number[],
  tooltip: string,
  chart?: V4Kpi["chart"],
): V4Kpi {
  return { key, title, subtitle, value, change, tone, source, routeKey, sparkline, tooltip, chart };
}

function distribution(label: string, value: number, source: V4SourceType, secondary?: number, rate?: number): V4DistributionPoint {
  return { label, value, secondary, rate, source };
}

function signal(
  id: string,
  title: string,
  source: string,
  time: string,
  category: V4ExternalSignal["category"],
  sentiment: V4ExternalSignal["sentiment"],
  sourceType: V4SourceType,
  impact: string,
  ownerRole: string,
  action: string,
  relatedWorkflow: V4ExternalSignal["relatedWorkflow"],
): V4ExternalSignal {
  return { id, title, source, time, category, sentiment, sourceType, impact, ownerRole, action, relatedWorkflow };
}

function timeline(
  id: string,
  date: string,
  title: string,
  subtitle: string,
  status: V4TimelineItem["status"],
  source: V4SourceType,
  detail: string,
  ownerRole: string,
  disabledReason?: string,
): V4TimelineItem {
  return { id, date, title, subtitle, status, source, detail, ownerRole, disabledReason };
}

function issue(
  id: string,
  title: string,
  severity: V4Severity,
  priority: V4Priority,
  status: V4IssueStatus,
  owner: string,
  updatedAt: string,
  source: V4SourceType,
  type: string,
  evidence: string,
  action: string,
  detail: string,
  relatedWorkflow: V4Issue["relatedWorkflow"],
): V4Issue {
  return { id, title, severity, priority, status, owner, updatedAt, source, type, evidence, action, detail, relatedWorkflow };
}

function owner(
  id: string,
  role: string,
  roleEn: string,
  tasks: number,
  progress: number,
  status: V4OwnerStatus,
  focus: string,
  responsibility: string,
  collaborators: string[],
): V4Owner {
  return { id, role, roleEn, tasks, progress, status, focus, responsibility, collaborators };
}

function checklist(
  id: string,
  title: string,
  ownerRole: string,
  status: V4IssueStatus,
  source: V4SourceType,
  detail: string,
): V4ChecklistItem {
  return { id, title, ownerRole, status, source, detail };
}

function feedback(
  id: string,
  topic: string,
  sentiment: V4Sentiment,
  summary: string,
  action: string,
  source: V4SourceType,
  date: string,
): V4FeedbackItem {
  return { id, topic, sentiment, summary, action, source, date };
}
type V4ActionEvidenceSeed = Partial<Pick<
  V4ActionItem,
  | "category"
  | "severity"
  | "sourceIssueId"
  | "sourceInsightId"
  | "sourceCommentId"
  | "sourceCommentExcerpt"
  | "sourceReviewText"
  | "sourceReviewMeta"
  | "relatedReportId"
>>;

const actionEvidenceSeeds: Record<string, V4ActionEvidenceSeed> = {
  "wk-a1": {
    category: "性能稳定性",
    severity: "high",
    sourceIssueId: "#WK-001",
    sourceInsightId: "wk-insight-performance-negative",
    sourceCommentId: "r_ac033b3d4ef5",
    sourceCommentExcerpt: "现阶段不推荐，等补丁，等优化，卡的要死。",
    sourceReviewText: "现阶段不推荐，等补丁，等优化，卡的要死，按照默认画质，刚开始天庭打架就是马赛克大乱斗。",
    sourceReviewMeta: { reviewId: "r_ac033b3d4ef5", recommendation: "不推荐", playtimeHours: 10, topic: "性能优化", createdAt: "2024-08-20", dataBoundary: `${WUKONG_SOURCE_NAME} 明细样本；仅作为性能线索，需技术复核。` },
    relatedReportId: "wk-r2",
  },
  "wk-a2": {
    category: "首小时体验",
    severity: "high",
    sourceIssueId: "#WK-001",
    sourceInsightId: "wk-insight-early-churn",
    sourceCommentId: "r_1db5e43ec4fe",
    sourceCommentExcerpt: "预售购买玩家遇到解压、下载和启动体验问题，早期体验受阻。",
    sourceReviewText: "预售购买玩家。19号就把游戏给下载好了，20号10点多一开服就启动游戏，然后开始解压缩，解压缩那叫一个费劲。",
    sourceReviewMeta: { reviewId: "r_1db5e43ec4fe", recommendation: "不推荐", playtimeHours: 9.8, topic: "价格购买", createdAt: "2024-08-20", dataBoundary: `${WUKONG_SOURCE_NAME} 明细样本；只能说明早期体验线索，不能推断购买转化或退款。` },
    relatedReportId: "wk-r2",
  },
  "wk-a3": {
    category: "深度体验问题",
    severity: "high",
    sourceIssueId: "#WK-002",
    sourceInsightId: "wk-insight-deep-negative",
    sourceCommentId: "r_ddeee91024ec",
    sourceCommentExcerpt: "地图引导、堆怪、Boss 视角和机动性被高时长不推荐样本集中提及。",
    sourceReviewText: "地图引导一坨，没有辨识度。堆怪堆的跟屎一样，一个怪追十万八千里。亢金龙boss战更是重量级。",
    sourceReviewMeta: { reviewId: "r_ddeee91024ec", recommendation: "不推荐", playtimeHours: 22.4, topic: "战斗体验", createdAt: "2024-08-21", dataBoundary: `${WUKONG_SOURCE_NAME} 明细样本；作为深度体验问题线索，需策划与技术复核。` },
    relatedReportId: "wk-r2",
  },
  "wk-a4": {
    category: "内容素材机会",
    severity: "medium",
    sourceIssueId: "#WK-004",
    sourceInsightId: "wk-insight-core-advocate",
    sourceCommentId: "r_976dbe1847dc",
    sourceCommentExcerpt: "人物面孔、剧情配乐和文化亲切感形成正向口碑素材。",
    sourceReviewText: "无论是人物面孔，还是剧情配乐。都给人一种莫名的亲切感。玩了16年游戏，都从未有这种感觉。",
    sourceReviewMeta: { reviewId: "r_976dbe1847dc", recommendation: "推荐", playtimeHours: 55.1, topic: "剧情文化", createdAt: "2024-08-21", dataBoundary: `${WUKONG_SOURCE_NAME} 明细样本；作为内容素材候选，使用前需人工复核语境。` },
    relatedReportId: "wk-r3",
  },
  "wk-a5": {
    category: "数据边界",
    severity: "medium",
    sourceIssueId: "#WK-DATA",
    sourceInsightId: "wk-insight-data-boundary",
    sourceCommentId: "dataset-boundary",
    sourceCommentExcerpt: "评论样本只能支持方向性判断，Mock 状态不能代表真实内部工单。",
    sourceReviewText: `${WUKONG_SOURCE_NAME} 评论样本用于问题发现和方向性验证，不能直接推断销量、退款、留存或 ROI。`,
    sourceReviewMeta: { reviewId: "dataset-boundary", recommendation: "不可用", topic: "数据边界", dataBoundary: "方法说明；不是单条玩家评论。" },
    relatedReportId: "wk-r6",
  },
  "zk-a1": {
    category: "未来接入",
    severity: "high",
    sourceIssueId: "#ZK-DATA",
    sourceInsightId: "zk-insight-feedback-disabled",
    sourceCommentExcerpt: "钟馗预发行阶段未接入真实玩家评论。",
    sourceReviewText: "当前项目无真实 Steam 评论、推荐率、游戏时长或上线后玩家负评工单。",
    sourceReviewMeta: { recommendation: "不可用", topic: "预发行边界", dataBoundary: "Future Integration；不得复用悟空评论样本。" },
    relatedReportId: "zk-r5",
  },
  "zk-a2": {
    category: "文化理解风险",
    severity: "high",
    sourceIssueId: "#ZK-002",
    sourceInsightId: "zk-insight-cultural-risk",
    sourceCommentExcerpt: "外部信号示意题材解释需求和误读风险需要复核。",
    sourceReviewText: "Mock 外部信号用于演示预发行风险识别，不代表真实玩家评论或市场结论。",
    sourceReviewMeta: { recommendation: "不可用", topic: "文化理解", dataBoundary: "Mock演示；需要未来接入媒体、社区和本地化反馈。" },
    relatedReportId: "zk-r2",
  },
  "zk-a3": {
    category: "发行内容准备",
    severity: "medium",
    sourceIssueId: "#ZK-003",
    sourceInsightId: "zk-insight-media-brief",
    sourceCommentExcerpt: "媒体 / KOL Brief 和视觉素材仍处于未来接入状态。",
    sourceReviewText: "预发行内容准备只展示工作流，不包装为真实市场反馈。",
    sourceReviewMeta: { recommendation: "不可用", topic: "媒体 Brief", dataBoundary: "Future Integration；需要未来接入媒体、KOL 和素材管理系统。" },
    relatedReportId: "zk-r3",
  },
  "zk-a4": {
    category: "版本门禁",
    severity: "medium",
    sourceIssueId: "#ZK-004",
    sourceInsightId: "zk-insight-release-gate",
    sourceCommentExcerpt: "开发里程碑、构建健康和 QA 风险属于版本时间线与复盘门禁。",
    sourceReviewText: "预发行里程碑为 Mock/Future 工作流示意，不代表真实发布状态。",
    sourceReviewMeta: { recommendation: "不可用", topic: "Release Gate", dataBoundary: "Mock演示 / Future Integration；需要未来接入项目管理与 CI/QA 系统。" },
    relatedReportId: "zk-r4",
  },
};

function inferProjectId(id: string): V4ProjectId {
  return id.startsWith("zk-") ? "zhongkui" : "wukong";
}

function inferActionCategory(finding: string, evidence: string, action: string): string {
  const haystack = `${finding} ${evidence} ${action}`;
  if (/性能|配置|崩溃|闪退|帧率|补丁|构建|Gate/.test(haystack)) return "性能稳定性";
  if (/首小时|低时长|引导|购买|价格|启动|解压/.test(haystack)) return "首小时体验";
  if (/战斗|Boss|地图|深度/.test(haystack)) return "深度体验问题";
  if (/文化|剧情|内容|FAQ|Brief|KOL|UGC|素材/.test(haystack)) return "内容素材机会";
  if (/边界|样本|数据/.test(haystack)) return "数据边界";
  return "其他待拆解";
}

function inferActionSeverity(status: V4IssueStatus, priority: V4Priority, source: V4SourceType): V4Severity {
  if (priority === "high" || status === "validating" || status === "assigned") return "high";
  if (source === "future" || status === "review" || status === "processing" || priority === "medium") return "medium";
  return "low";
}

function actionStatusForIssueStatus(status: V4IssueStatus): V4ActionItem["actionStatus"] {
  if (status === "assigned" || status === "validating") return "assigned";
  if (status === "processing" || status === "responded" || status === "watching") return "in_progress";
  if (status === "review") return "review_pending";
  if (status === "closed") return "closed";
  return "pending_validation";
}

function sourceBoundaryForAction(projectId: V4ProjectId, source: V4SourceType): string {
  if (projectId === "zhongkui") return "预发行项目：未接入真实玩家评论；仅展示 Mock / Future Integration。";
  if (source === "real") return `${WUKONG_SOURCE_NAME} 明细样本；仅用于样本统计和证据追溯。`;
  if (source === "derived") return `${WUKONG_SOURCE_NAME} 聚合统计 / 明细样本上的分析推导；需人工复核，不能直接推断销量、退款、留存或 ROI。`;
  if (source === "mock") return "Mock演示；用于流程结构，不代表真实内部工单。";
  return "未来接入；需连接项目管理、工单或数据系统后使用。";
}

function actionItem(
  id: string,
  finding: string,
  evidence: string,
  judgment: string,
  action: string,
  ownerRole: string,
  status: V4IssueStatus,
  source: V4SourceType,
  routeKey: V4ActionItem["routeKey"],
  nextStep: string,
  relatedIssueId?: string,
  relatedQuadrantId?: V4ActionItem["relatedQuadrantId"],
): V4ActionItem {
  const projectId = inferProjectId(id);
  const priority: V4Priority = status === "validating" || status === "assigned" ? "high" : status === "processing" || status === "pending" ? "medium" : "low";
  const deadline = status === "review" ? "本周复盘" : status === "processing" ? "48 小时内" : status === "pending" ? "待确认" : "24 小时内";
  const blocker = source === "future" ? "等待未来数据 / 系统接入" : status === "pending" ? "待确认责任拆分" : "无明确阻塞";
  const reviewResult = status === "review" ? "进入管理层摘要复盘" : status === "closed" ? "已关闭并沉淀" : "待复盘";
  const evidenceSource = source === "real" ? "真实样本" : source === "derived" ? "分析推导" : source === "mock" ? "Mock演示" : source === "future" ? "未来接入" : "公开参考";
  const seed = actionEvidenceSeeds[id] ?? {};
  const workflowId = workflowIdForRoute(routeKey);
  const sourceIssueId = seed.sourceIssueId ?? relatedIssueId ?? `${projectId}-${id}-issue`;
  const sourceInsightId = seed.sourceInsightId ?? `${id}-insight`;
  const category = seed.category ?? inferActionCategory(finding, evidence, action);
  const severity = seed.severity ?? inferActionSeverity(status, priority, source);
  const sourceCommentExcerpt = seed.sourceCommentExcerpt ?? (projectId === "zhongkui" ? "预发行项目无真实玩家评论；该工单仅为 Mock / Future Integration。" : evidence);
  const sourceReviewText = seed.sourceReviewText ?? sourceCommentExcerpt;
  const sourceReviewMeta = seed.sourceReviewMeta ?? { recommendation: projectId === "zhongkui" ? "不可用" : undefined, topic: category, dataBoundary: sourceBoundaryForAction(projectId, source) };
  const relatedReportId = seed.relatedReportId;

  return {
    id,
    projectId,
    finding,
    evidence,
    judgment,
    action,
    ownerRole,
    status,
    actionStatus: actionStatusForIssueStatus(status),
    source,
    sourceType: source,
    routeKey,
    workflowId,
    nextStep,
    nextAction: nextStep,
    priority,
    severity,
    category,
    deadline,
    dueLabel: deadline,
    blocker,
    reviewResult,
    evidenceSource,
    sourceIssueId,
    sourceInsightId,
    sourceCommentId: seed.sourceCommentId,
    sourceCommentExcerpt,
    sourceReviewText,
    sourceReviewMeta,
    relatedRoutes: {
      issue: sourceIssueId,
      insight: sourceInsightId,
      feedback: relatedQuadrantId ? `quadrant:${relatedQuadrantId}` : undefined,
      analytics: relatedQuadrantId ? "playtime-sentiment-scatter" : routeKey === "analytics" ? "data-analytics" : undefined,
      report: relatedReportId,
      workflow: routeKey,
    },
    relatedIssueId,
    relatedQuadrantId,
    relatedReportId,
  };
}
function reportItem(
  id: string,
  title: string,
  summary: string,
  ownerRole: string,
  action: string,
  source: V4SourceType,
  kind: V4ReportItem["kind"],
  status?: V4IssueStatus,
): V4ReportItem {
  return { id, title, summary, ownerRole, action, source, kind, status };
}

const wukongQuadrants: V4Quadrant[] = [
  {
    id: "early_churn_risk",
    title: "早期流失风险",
    subtitle: "低时长 + 负向",
    count: 1629,
    share: 10.3,
    playtimeLabel: "0-10h",
    sentimentLabel: "负向 / 不推荐",
    strategy: "首小时体验排查",
    generatedOutput: "首小时体验 Issue",
    topTopics: ["性能优化", "战斗体验", "价格购买"],
    ownerRole: "技术负责人 / 策划负责人",
    action: "建议优先复核配置、卡顿、Boss 难度、购买预期和新手引导。",
    source: "derived",
  },
  {
    id: "deep_experience_issue",
    title: "深度体验问题",
    subtitle: "高时长 + 负向",
    count: 955,
    share: 6.0,
    playtimeLabel: "10h+",
    sentimentLabel: "负向 / 不推荐",
    strategy: "版本复盘与系统性问题验证",
    generatedOutput: "深度体验 Issue",
    topTopics: ["战斗体验", "性能优化", "地图 / 引导"],
    ownerRole: "策划负责人 / 技术负责人",
    action: "建议进入版本复盘，拆解 Boss、判定、后期体验和稳定性证据。",
    source: "derived",
  },
  {
    id: "initial_positive",
    title: "初始好感用户",
    subtitle: "低时长 + 正向",
    count: 7000,
    share: 44.1,
    playtimeLabel: "0-10h",
    sentimentLabel: "正向 / 推荐",
    strategy: "推动继续体验和内容触达",
    generatedOutput: "留存触达建议",
    topTopics: ["其他反馈", "剧情文化", "美术音乐"],
    ownerRole: "社区负责人",
    action: "建议沉淀新手阶段 FAQ、攻略入口和轻量内容触达。",
    source: "derived",
  },
  {
    id: "core_advocate",
    title: "核心口碑用户",
    subtitle: "高时长 + 正向",
    count: 6285,
    share: 39.6,
    playtimeLabel: "10h+",
    sentimentLabel: "正向 / 推荐",
    strategy: "UGC、攻略、KOL、社区激励",
    generatedOutput: "传播机会 Brief",
    topTopics: ["剧情文化", "战斗体验", "美术音乐"],
    ownerRole: "社区负责人 / 商务协同负责人",
    action: "建议筛选高时长正向主题，生成 UGC、KOL 和媒体 Brief 候选。",
    source: "derived",
  },
];

const zhongkuiQuadrants: V4Quadrant[] = [
  {
    id: "future",
    title: "玩家四象限未启用",
    subtitle: "预发行阶段",
    count: 0,
    share: 0,
    playtimeLabel: "不可用",
    sentimentLabel: "不可用",
    strategy: "等待试玩 / 上线后反馈",
    generatedOutput: "未来接入",
    topTopics: ["试玩反馈", "媒体试玩", "社区问卷"],
    ownerRole: "数据负责人",
    action: "预发行阶段未接入真实玩家反馈，玩家四象限将在试玩 / 上线后启用。",
    source: "future",
    disabledReason: "预发行阶段未接入真实玩家反馈，玩家四象限将在试玩 / 上线后启用",
  },
];

const wukongScatterPoints: V4ScatterPoint[] = [
  { id: "sc-early-performance", label: "性能早期负向", topic: "性能优化", playtimeHours: 1.1, sentimentScore: -0.72, reviewCount: 551, recommendRate: 50, quadrant: "early_churn_risk", polarity: "negative", priority: "high", ownerRole: "技术负责人", source: "derived", action: "进入技术验证清单，复核配置、帧率、崩溃与补丁反馈。", description: "尝鲜用户不推荐样本，建议验证配置和卡顿。" },
  { id: "sc-light-combat", label: "轻度战斗负向", topic: "战斗体验", playtimeHours: 6.2, sentimentScore: -0.48, reviewCount: 1078, recommendRate: 86, quadrant: "early_churn_risk", polarity: "negative", priority: "high", ownerRole: "策划负责人", source: "derived", action: "拆解 Boss 难度、判定、键鼠操作和首小时引导。", description: "轻度体验负向样本，建议拆解 Boss 难度和引导。" },
  { id: "sc-core-negative", label: "核心推进负向", topic: "战斗体验", playtimeHours: 14.7, sentimentScore: -0.56, reviewCount: 955, recommendRate: 87, quadrant: "deep_experience_issue", polarity: "negative", priority: "high", ownerRole: "策划负责人 / 技术负责人", source: "derived", action: "进入版本复盘，验证深度体验和系统性问题。", description: "核心推进负向样本，适合进入版本复盘。" },
  { id: "sc-light-positive", label: "轻度体验正向", topic: "剧情文化", playtimeHours: 6.2, sentimentScore: 0.62, reviewCount: 6438, recommendRate: 86, quadrant: "initial_positive", polarity: "positive", priority: "medium", ownerRole: "社区负责人", source: "derived", action: "沉淀新手 FAQ、攻略入口和轻量内容触达。", description: "轻度体验推荐样本，可用于继续体验触达。" },
  { id: "sc-core-positive", label: "核心口碑正向", topic: "剧情文化", playtimeHours: 14.7, sentimentScore: 0.74, reviewCount: 6279, recommendRate: 87, quadrant: "core_advocate", polarity: "positive", priority: "medium", ownerRole: "社区负责人 / 商务协同负责人", source: "derived", action: "筛选正向主题，生成 UGC、KOL 和媒体 Brief 候选。", description: "核心推进推荐样本，可转化为社区内容。" },
  { id: "sc-deep-positive", label: "深度玩家正向", topic: "美术音乐", playtimeHours: 50, sentimentScore: 0.82, reviewCount: 6, recommendRate: 100, quadrant: "core_advocate", polarity: "positive", priority: "low", ownerRole: "社区负责人", source: "derived", action: "只作方向性观察，人工复核语境后再用于素材。", description: "深度玩家样本量小，只作方向性观察。" },
];

const zhongkuiScatterPoints: V4ScatterPoint[] = [];

const wukongQualityNotes: V4DataQualityNote[] = [
  { title: "原始数据源", detail: `${WUKONG_SOURCE_NAME}；平台 ${WUKONG_SOURCE_PLATFORM}；聚合统计覆盖 ${WUKONG_AGGREGATE_DATE_RANGE}。`, source: "real" },
  { title: "聚合统计样本", detail: `${formatNumber(WUKONG_AGGREGATE_REVIEW_COUNT)} 条 Steam 评论；推荐 ${formatNumber(WUKONG_RECOMMENDED_COUNT)}，不推荐 ${formatNumber(WUKONG_NOT_RECOMMENDED_COUNT)}，推荐率 ${WUKONG_RECOMMEND_RATE.toFixed(2)}%。`, source: "real" },
  { title: "可追溯明细样本", detail: `${formatNumber(WUKONG_DETAIL_REVIEW_COUNT)} 条评论明细，覆盖 ${WUKONG_DETAIL_DATE_RANGE}；用于评论摘录、证据追溯和 ActionTicket 来源，不暴露用户链接或敏感账号信息。`, source: "real" },
  { title: "分析推导", detail: "四象限、Issue、行动建议来自主题、推荐状态、时长分层和规则推导，需人工复核。", source: "derived" },
  { title: "Mock 状态", detail: "负责人、截止时间、处理状态、构建健康和复盘状态为 Mock演示 / 未来接入。", source: "mock" },
  { title: "边界", detail: WUKONG_METHOD_BOUNDARY, source: "derived" },
];

const zhongkuiQualityNotes: V4DataQualityNote[] = [
  { title: "预发行边界", detail: "未接入真实 Steam 评论、游戏时长、推荐率或玩家负评工单。", source: "future" },
  { title: "Mock 演示", detail: "当前只展示外部信号、发行准备、文化理解风险和里程碑工作流示意。", source: "mock" },
  { title: "未来接入", detail: "玩家四象限将在试玩反馈、媒体试玩、社区问卷或正式上线后启用。", source: "future" },
];
const fallbackWukongAnalytics: V4AnalyticsSet = {
  reviewTrend: [
    { label: "08-19", momentum: 100, issues: 0, solved: 8 },
    { label: "08-20", momentum: 86, issues: 1525, solved: 9377 },
    { label: "08-21", momentum: 79, issues: 1059, solved: 3900 },
  ],
  topicDistribution: [
    distribution("其他反馈", 9234, "real", 919, 90),
    distribution("战斗体验", 2071, "real", 595, 71),
    distribution("剧情文化", 2039, "real", 110, 95),
    distribution("性能优化", 1842, "real", 788, 57),
    distribution("价格购买", 420, "real", 114, 73),
  ],
  issueDistribution: [
    distribution("性能优化", 788, "derived", 1842, 57),
    distribution("战斗体验", 595, "derived", 2071, 71),
    distribution("价格购买", 114, "derived", 420, 73),
    distribution("剧情文化", 110, "derived", 2039, 95),
  ],
  sentimentDistribution: [distribution("推荐", 13285, "real"), distribution("不推荐", 2584, "real")],
  playtimeDistribution: [
    distribution("尝鲜用户", 1113, "real", 551, 50),
    distribution("轻度体验", 7516, "real", 1078, 86),
    distribution("核心推进", 7234, "real", 955, 87),
    distribution("深度玩家", 6, "real", 0, 100),
  ],
  quadrants: wukongQuadrants,
  scatterPoints: wukongScatterPoints,
  qualityNotes: wukongQualityNotes,
};

const zhongkuiAnalytics: V4AnalyticsSet = {
  reviewTrend: [
    { label: "周一", momentum: 32, issues: 5, solved: 2 },
    { label: "周二", momentum: 38, issues: 5, solved: 3 },
    { label: "周三", momentum: 43, issues: 6, solved: 4 },
    { label: "周四", momentum: 49, issues: 5, solved: 5 },
    { label: "周五", momentum: 54, issues: 4, solved: 5 },
    { label: "周六", momentum: 58, issues: 4, solved: 6 },
    { label: "周日", momentum: 62, issues: 3, solved: 6 },
  ],
  topicDistribution: [
    distribution("外部热度", 38, "mock", 12, 68),
    distribution("内容准备", 31, "future", 8, 72),
    distribution("文化理解", 24, "mock", 10, 58),
    distribution("媒体协作", 18, "future", 6, 64),
  ],
  issueDistribution: [
    distribution("文化理解风险", 5, "mock"),
    distribution("媒体物料缺口", 4, "future"),
    distribution("里程碑风险", 3, "mock"),
    distribution("传播口径风险", 3, "mock"),
  ],
  sentimentDistribution: [
    distribution("正向机会", 42, "mock"),
    distribution("中性观察", 36, "mock"),
    distribution("风险信号", 22, "mock"),
  ],
  playtimeDistribution: [
    distribution("试玩反馈", 0, "future"),
    distribution("媒体试玩", 0, "future"),
    distribution("社区问卷", 0, "future"),
  ],
  quadrants: zhongkuiQuadrants,
  scatterPoints: zhongkuiScatterPoints,
  qualityNotes: zhongkuiQualityNotes,
};

const wukongKpis: V4Kpi[] = [
  kpi("sample", "评论样本", "Review Sample", "15,869", "公开样本", "jade", "real", "analytics", [8, 10902, 4959], `${WUKONG_SOURCE_NAME} 聚合统计评论总量。`),
  kpi("sentiment", "推荐率", "Recommend Rate", "83.7%", "13,285 条推荐", "jade", "real", "feedback", [100, 86, 79], `${WUKONG_SOURCE_NAME} 推荐状态统计，不代表全量玩家态度。`),
  kpi("negative", "不推荐评论", "不推荐样本", "2,584", "需复核主题", "red", "real", "issues", [0, 1525, 1059], `${WUKONG_SOURCE_NAME} 不推荐评论数量，用于发现问题线索。`),
  kpi("issues", "待处理问题", "Open Issues", "5", "分析推导", "amber", "derived", "issues", [7, 6, 6, 5, 5], "由评论主题、负向比例和风险规则推导的问题池。"),
  kpi("signals", "外部信号", "External Signals", "4", "环境扫描", "purple", "public", "signals", [1, 2, 3, 4], "外部信号只用于环境扫描，不能直接推断销量、退款或留存。"),
  kpi("health", "版本健康度", "Build Health", "92%", "健康", "gold", "mock", "release", [86, 88, 90, 89, 91, 92], "构建健康度为 Mock演示，需要接入真实构建与 QA 系统。", "gauge"),
];

const zhongkuiKpis: V4Kpi[] = [
  kpi("momentum", "项目动能", "Project Momentum", "68", "+8.6%", "accent", "mock", "signals", [22, 28, 35, 44, 52, 60, 68], "预发行项目动能为 Mock演示和未来接入信号，不使用悟空评论数据。"),
  kpi("progress", "研发进度", "Dev Progress", "77%", "+12%", "accent", "mock", "release", [51, 56, 60, 64, 68, 73, 77], "研发进度为里程碑演示数据，需要未来接入项目管理系统。"),
  kpi("issues", "预发行风险", "Pre-release Risks", "5", "待复核", "red", "mock", "issues", [6, 6, 5, 5, 5], "仅展示开发期和发行准备风险，不展示上线后玩家负向工单。"),
  kpi("content", "内容准备度", "Content Readiness", "72%", "+9%", "gold", "future", "content", [42, 49, 55, 61, 66, 72], "内容准备度需要未来接入物料、媒体和 KOL 工作流。"),
  kpi("signals", "外部信号", "External Signals", "4", "预发行扫描", "purple", "future", "signals", [1, 1, 2, 3, 4], "外部信号用于预发行环境扫描，不替代内部结论。"),
  kpi("health", "构建健康度", "Build Health", "92%", "健康", "gold", "mock", "release", [80, 83, 84, 87, 89, 91, 92], "构建健康度为 Mock演示，需要未来接入 CI、QA 与版本系统。", "gauge"),
];

const wukongInsights: V4Insight[] = [
  { title: "推荐率保持高位，但不推荐评论集中在性能优化和战斗体验", subtitle: "建议先复核崩溃、卡顿、键鼠操作和首小时引导，再进入版本修复队列。", action: "进入问题与工单", tone: "amber", source: "derived", routeKey: "issues" },
  { title: "剧情文化和美术音乐仍可转化为社区内容资产", subtitle: "建议沉淀 Boss 攻略、路线解释、配置 FAQ 与复盘素材。", action: "生成发行内容", tone: "jade", source: "real", routeKey: "content" },
];

const zhongkuiInsights: V4Insight[] = [
  { title: "预发行阶段核心输入是外部信号和发行准备，不是上线后反馈", subtitle: "建议把题材理解风险、媒体口径和 KOL Brief 作为当前优先级。", action: "查看外部信号", tone: "accent", source: "mock", routeKey: "signals" },
  { title: "文化素材解释需求上升，适合提前准备社区说明资产", subtitle: "建议复核视觉素材、世界观关键词和本地化表达边界。", action: "进入商务与内容", tone: "gold", source: "future", routeKey: "content" },
];


const wukongActions: V4ActionItem[] = [
  actionItem("wk-a1", "性能优化负向样本集中", "性能优化 1,842 条相关评论，其中 788 条为不推荐，推荐率 57.2%。", "该问题更接近技术验证和配置体验风险，不能直接推断退款或留存。", "技术负责人复核配置、帧率、崩溃和补丁反馈。", "技术负责人", "validating", "derived", "release", "形成技术验证清单和社区 FAQ 边界。", "#WK-001", "early_churn_risk"),
  actionItem("wk-a2", "低时长负向反馈形成早期体验风险", "0-10h 负向 / 不推荐约 1,629 条，集中在性能、战斗和价格购买。", "首小时体验会影响新玩家感受，需优先确认是否由配置、引导或购买预期触发。", "项目管理牵头拆分首小时体验 Issue，联动技术、策划、客服和社区。", "项目管理负责人", "pending", "derived", "issues", "完成早期体验复核口径和责任拆分。", "#WK-001", "early_churn_risk"),
  actionItem("wk-a3", "高时长负向代表深度体验问题", "10h+ 负向 / 不推荐约 955 条，主要进入战斗体验和系统性问题复盘。", "高时长用户仍给出负向反馈，说明问题可能不只发生在首小时。", "策划负责人和技术负责人共同复核 Boss、判定、地图引导和稳定性证据。", "策划负责人", "assigned", "derived", "issues", "进入版本复盘并标记需要后续验证的问题。", "#WK-002", "deep_experience_issue"),
  actionItem("wk-a4", "核心口碑用户可转化为内容资产", "10h+ 正向 / 推荐约 6,285 条，剧情文化、美术音乐和战斗体验有传播价值。", "该人群适合作为 UGC、攻略、KOL 和媒体 Brief 的素材候选。", "社区负责人筛选正向主题，商务协同负责人准备 KOL / UGC 选题。", "社区负责人", "watching", "derived", "content", "生成内容候选清单，人工复核语境后使用。", "#WK-004", "core_advocate"),
  actionItem("wk-a5", "样本边界需要随报告展示", "真实评论样本和分析推导可以支持方向性判断，Mock 状态不能代表真实内部工单。", "所有结论都需要标注真实样本、分析推导、Mock演示或未来接入。", "数据负责人维护数据边界，并在管理层摘要保留方法说明。", "数据负责人", "review", "derived", "report", "在周报和复盘中保留边界说明。"),
];

const zhongkuiActions: V4ActionItem[] = [
  actionItem("zk-a1", "预发行阶段不启用真实玩家反馈", "未接入 Steam 评论、推荐率、游戏时长和玩家四象限。", "当前核心输入应为外部信号、发行准备、文化理解风险和未来接入。", "数据负责人保留禁用态，并说明未来启用条件。", "数据负责人", "pending", "future", "settings", "接入试玩反馈、媒体试玩或正式上线评论后再启用玩家反馈。"),
  actionItem("zk-a2", "文化理解风险需要前置说明", "Mock 外部信号显示题材解释需求和误读风险需要复核。", "预发行阶段适合先准备世界观说明、本地化表达和 FAQ。", "内容负责人复核世界观关键词和公开说明边界。", "内容负责人", "validating", "mock", "content", "形成媒体与社区可复用说明。"),
  actionItem("zk-a3", "媒体 / KOL Brief 是当前主要输出", "KOL Brief、媒体包和视觉素材仍标注未来接入。", "发行内容准备会影响预热质量，但不能包装为真实市场结果。", "发行负责人和商务协同负责人维护素材与 Brief 清单。", "发行负责人", "assigned", "future", "content", "准备媒体 Brief、KOL 选题和视觉素材说明。"),
  actionItem("zk-a4", "开发里程碑需要进入 Release Gate", "预发行 Timeline 中里程碑、素材评审和外部测试均为 Mock/Future。", "需要把构建健康、QA 风险和发布门禁集中在版本时间线与复盘页面。", "制作负责人同步构建健康、风险 Gate 和未来接入项。", "制作负责人", "processing", "mock", "release", "输出阶段汇报和风险门禁清单。"),
];

const wukongReports: V4ReportItem[] = [
  reportItem("wk-r1", "今日关键变化", "推荐率为 83.7%，但性能优化、战斗体验和价格购买仍是负向复核重点。", "数据负责人", "在 Data Analytics 和 Issue Center 复核趋势与主题。", "real", "change", "watching"),
  reportItem("wk-r2", "核心风险", "低时长负向和高时长负向分别对应早期体验风险与深度体验问题。", "项目管理负责人", "拆分首小时体验 Issue 和版本复盘 Issue。", "derived", "risk", "pending"),
  reportItem("wk-r3", "核心机会", "核心口碑用户和剧情文化正向主题可转化为社区、KOL 和 UGC 内容。", "社区负责人", "筛选正向主题并生成 Brief 候选。", "derived", "opportunity", "watching"),
  reportItem("wk-r4", "建议动作", "事实、判断和动作需要一一对应，优先输出技术验证、策划拆解、FAQ 和内容 Brief。", "制作负责人", "按 Owner 跟踪状态，并在下个周期复盘。", "mock", "action", "review"),
  reportItem("wk-r5", "复盘输出", "Issue 状态和截止时间仍为 Mock演示，需未来接入真实任务系统。", "项目管理负责人", "保留复盘记录和数据边界。", "mock", "review", "review"),
  reportItem("wk-r6", "数据边界", "评论样本不能用于销量、退款、留存或 ROI 推断。", "数据负责人", "在所有报告中保留真实样本 / 分析推导 / Mock / 未来接入标签。", "derived", "boundary"),
];

const zhongkuiReports: V4ReportItem[] = [
  reportItem("zk-r1", "阶段摘要", "钟馗当前为预发行 / 开发阶段，核心输入是外部信号、内容准备和里程碑。", "制作负责人", "维持预发行工作流，不展示上线后玩家反馈。", "mock", "change", "processing"),
  reportItem("zk-r2", "核心风险", "文化理解风险和传播口径需要提前验证。", "内容负责人", "准备世界观说明、本地化表达和 FAQ。", "mock", "risk", "validating"),
  reportItem("zk-r3", "核心机会", "媒体 / KOL Brief 和视觉素材解释适合成为预发行阶段重点输出。", "发行负责人", "维护媒体 Brief、KOL 选题和素材包清单。", "future", "opportunity", "assigned"),
  reportItem("zk-r4", "建议动作", "外部信号 -> 风险识别 -> 内容准备 -> 发行任务 -> Timeline -> Report 是当前闭环。", "项目管理负责人", "把预发行风险、内容输出和里程碑放入周报。", "mock", "action", "review"),
  reportItem("zk-r5", "数据边界", "未接入真实玩家评论、推荐率、游戏时长或玩家四象限。", "数据负责人", "玩家反馈模块保持 disabled，直到试玩或上线后数据接入。", "future", "boundary"),
];
const wukongSignals: V4ExternalSignal[] = [
  signal("wk-s1", "公开商店口碑维持高位，性能反馈仍需观察", "Steam", "2 小时前", "market", "positive", "public", "口碑稳定但技术复核仍有价值", "数据负责人", "建议观察评论主题变化", "analytics"),
  signal("wk-s2", "平台活动带来二次曝光窗口", "平台活动", "5 小时前", "market", "positive", "mock", "活动期客服与 FAQ 压力可能上升", "发行负责人", "建议准备活动 FAQ", "signals"),
  signal("wk-s3", "引擎补丁发布，可用于技术复核路径", "Unreal Engine", "1 天前", "tech", "neutral", "public", "可能影响配置、帧率和崩溃复核", "技术负责人", "建议技术团队评估", "release"),
  signal("wk-s4", "社区攻略讨论热度上升", "社区观察", "1 天前", "community", "positive", "derived", "可转化为 UGC 和 FAQ 选题", "社区负责人", "建议转化为 UGC 选题", "signals"),
];

const zhongkuiSignals: V4ExternalSignal[] = [
  signal("zk-s1", "IP 讨论热度上升，题材解释需求同步增加", "社区观察", "2 小时前", "community", "neutral", "mock", "外部理解成本需要提前管理", "内容负责人", "建议准备世界观说明", "signals"),
  signal("zk-s2", "媒体预热素材窗口临近，KOL Brief 待确认", "媒体台账", "6 小时前", "publishing", "positive", "future", "物料节奏影响预发行传播", "发行负责人", "建议发行团队复核", "signals"),
  signal("zk-s3", "文化理解风险需要统一对外口径", "公开观察", "1 天前", "policy", "negative", "mock", "误读风险需要提前解释", "内容负责人", "建议本地化与法务复核", "signals"),
  signal("zk-s4", "平台商店页面资产仍待未来接入校验", "平台协作", "2 天前", "market", "neutral", "future", "商店页素材和文案需要接入状态", "商务协同负责人", "建议维护接入清单", "settings"),
];

const wukongTimeline: V4TimelineItem[] = [
  timeline("wk-t1", "08-19", "上线首日评论样本进入数据池", "公开样本", "done", "real", `${WUKONG_SOURCE_NAME} 聚合统计包含首日公开评论样本。`, "数据负责人"),
  timeline("wk-t2", "08-20", "评论高峰与推荐率复核", "数据复核", "active", "real", "评论量高峰日需要结合主题和不推荐评论复核。", "数据负责人"),
  timeline("wk-t3", "08-21", "性能与战斗体验问题聚合", "问题推导", "risk", "derived", "由不推荐评论和主题分布推导高优先级问题。", "技术负责人"),
  timeline("wk-t4", "本周", "版本修复与 FAQ 准备", "流程演示", "pending", "mock", "状态、截止时间和处理人需要未来接入工单系统。", "制作负责人"),
  timeline("wk-t5", "本月", "运营复盘输出", "复盘沉淀", "pending", "mock", "汇总 Issue、Owner、Signal 和 Timeline 证据。", "项目管理负责人"),
];

const zhongkuiTimeline: V4TimelineItem[] = [
  timeline("zk-t1", "05-10", "开发里程碑复核", "里程碑", "done", "mock", "预发行项目节点，仅作流程演示。", "制作负责人"),
  timeline("zk-t2", "05-16", "发行素材评审", "预发行准备", "active", "mock", "确认媒体、KOL、社区预热素材。", "发行负责人"),
  timeline("zk-t3", "05-20", "题材解释复核", "内容风险", "risk", "future", "建议复核文化理解风险和本地化表达。", "内容负责人"),
  timeline("zk-t4", "05-25", "外部测试准备", "未来接入", "future", "future", "未来节点，不代表项目已发布。", "技术负责人"),
  timeline("zk-t5", "待定", "上线反馈闭环", "不可用", "disabled", "future", "钟馗仍为预发行项目，不能展示上线后反馈闭环。", "项目管理负责人", "预发行阶段未接入真实玩家反馈"),
];

const wukongIssues: V4Issue[] = [
  issue("#WK-101", "性能优化反馈需要技术复核", "high", "high", "validating", "技术负责人", "2 小时前", "derived", "性能稳定性", "不推荐评论集中，涉及崩溃、卡顿和配置体验。", "复核配置、帧率、崩溃与补丁反馈。", `来自 ${WUKONG_SOURCE_NAME} 的主题和不推荐评论分析推导。`, "release"),
  issue("#WK-102", "战斗体验反馈需要策划拆解", "high", "high", "assigned", "策划负责人", "5 小时前", "derived", "战斗体验", "涉及 Boss 难度、判定、键鼠操作和新手流失。", "拆分首小时体验、Boss 难度和操作反馈。", `来自 ${WUKONG_SOURCE_NAME} 不推荐评论样本的主题聚合。`, "issues"),
  issue("#WK-103", "价格购买预期需要客服与社区解释", "medium", "medium", "processing", "客服负责人", "1 天前", "derived", "购买预期", "低时长负向反馈中包含购买预期和退款表达。", "准备 FAQ 和客服答复边界。", "评论数据只能提示线索，不能直接推断退款。", "feedback"),
  issue("#WK-104", "剧情文化高口碑可沉淀内容素材", "medium", "medium", "watching", "社区负责人", "1 天前", "real", "内容素材机会", "剧情文化推荐率高，适合转化为社区内容。", "沉淀剧情解释、攻略和 UGC 选题。", `来自 ${WUKONG_SOURCE_NAME} 的主题分布与推荐状态。`, "content"),
  issue("#WK-105", "运营活动 FAQ 与版本复盘待整合", "low", "medium", "pending", "发行负责人", "2 天前", "mock", "发行输出", "活动状态与 FAQ 需要未来接入内部流程。", "生成周报、FAQ 和复盘摘要。", "内部状态为 Mock演示，不参与真实业务判断。", "settings"),
];

const zhongkuiIssues: V4Issue[] = [
  issue("#ZK-21", "文化素材解释口径待确认", "high", "high", "validating", "内容负责人", "2 小时前", "mock", "文化理解风险", "预发行阶段需要提前降低题材理解成本。", "复核世界观关键词、本地化表达和公开说明边界。", "Mock演示，仅用于展示预发行风险流转。", "content"),
  issue("#ZK-18", "媒体预热素材未完成", "high", "high", "assigned", "发行负责人", "5 小时前", "future", "内容素材机会", "KOL Brief、媒体包和视觉素材仍需未来接入状态。", "补齐媒体 Brief 和素材清单。", "未来接入项，不代表真实内部进度。", "content"),
  issue("#ZK-14", "版本里程碑风险需同步", "medium", "medium", "processing", "制作负责人", "1 天前", "mock", "版本时间线", "开发里程碑和预发行节点需要统一状态。", "同步构建健康、QA 风险和发布 gate。", "Mock演示，仅用于流程展示。", "release"),
  issue("#ZK-12", "外部传播误读风险待复核", "medium", "medium", "watching", "社区负责人", "1 天前", "mock", "社区舆情", "外部话题可能需要统一对外说明。", "准备社区解释资产和问答口径。", "Mock演示，不作为真实舆情结论。", "signals"),
  issue("#ZK-09", "商务协同接入清单待确认", "low", "medium", "pending", "商务协同负责人", "2 天前", "future", "商务协作", "平台、代理商和媒体数据需要未来接入。", "维护未来接入清单。", "未来接入项，不包含玩家反馈数据。", "settings"),
];

const wukongOwners: V4Owner[] = [
  owner("wk-o1", "制作负责人", "Producer", 8, 75, "on_track", "版本复盘与跨团队优先级", "确认修复、复盘和发行输出优先级", ["技术负责人", "发行负责人"]),
  owner("wk-o2", "技术负责人", "Tech Lead", 7, 66, "at_risk", "性能、崩溃、配置和构建健康", "复核技术问题并输出修复状态", ["数据负责人", "客服负责人"]),
  owner("wk-o3", "策划负责人", "Design Lead", 6, 71, "on_track", "战斗体验、引导和首小时问题", "拆解玩法体验反馈和验证标准", ["社区负责人", "客服负责人"]),
  owner("wk-o4", "发行负责人", "Publishing Lead", 6, 68, "on_track", "FAQ、Brief 和活动沟通", "将问题转化为发行与社区内容", ["社区负责人", "项目管理负责人"]),
  owner("wk-o5", "社区负责人", "Community Lead", 5, 80, "on_track", "社区 FAQ、UGC 与玩家解释", "沉淀玩家侧可见解释资产", ["发行负责人", "客服负责人"]),
  owner("wk-o6", "数据负责人", "Data Lead", 5, 78, "on_track", "评论样本、主题分布和数据边界", "维护真实样本与分析推导口径", ["制作负责人", "技术负责人"]),
];

const zhongkuiOwners: V4Owner[] = [
  owner("zk-o1", "制作负责人", "Producer", 8, 75, "on_track", "开发里程碑和发行准备优先级", "统筹预发行风险与里程碑", ["技术负责人", "发行负责人"]),
  owner("zk-o2", "技术负责人", "Tech Lead", 6, 66, "on_track", "构建健康和测试准备", "维护开发期构建与测试状态", ["制作负责人", "项目管理负责人"]),
  owner("zk-o3", "策划负责人", "Design Lead", 6, 71, "on_track", "题材表达和玩法预期", "复核预发行玩法信息边界", ["内容负责人", "发行负责人"]),
  owner("zk-o4", "美术负责人", "Art Lead", 5, 80, "on_track", "预热视觉资产和解释素材", "准备媒体与社区视觉素材", ["内容负责人", "发行负责人"]),
  owner("zk-o5", "发行负责人", "Publishing Lead", 4, 60, "at_risk", "媒体 / KOL Brief 与传播口径", "推进预发行传播工作流", ["内容负责人", "商务协同负责人"]),
  owner("zk-o6", "内容负责人", "Content Lead", 5, 64, "at_risk", "文化理解风险和世界观说明", "统一题材解释和本地化表达", ["社区负责人", "发行负责人"]),
];

const wukongChecklist: V4ChecklistItem[] = [
  checklist("wk-c1", "性能问题复核", "技术负责人", "validating", "derived", `从 ${WUKONG_SOURCE_NAME} 不推荐评论中抽取性能相关线索。`),
  checklist("wk-c2", "战斗体验拆解", "策划负责人", "assigned", "derived", "拆分 Boss 难度、判定、键鼠操作与首小时引导。"),
  checklist("wk-c3", "社区 FAQ 输出", "社区负责人", "processing", "mock", "内部内容发布状态为 Mock演示。"),
  checklist("wk-c4", "版本复盘摘要", "制作负责人", "pending", "mock", "需要未来接入真实版本与工单系统。"),
];

const zhongkuiChecklist: V4ChecklistItem[] = [
  checklist("zk-c1", "开发里程碑复核", "制作负责人", "processing", "mock", "预发行里程碑为 Mock演示。"),
  checklist("zk-c2", "媒体 Brief 准备", "发行负责人", "assigned", "future", "需要未来接入媒体与 KOL 工作台。"),
  checklist("zk-c3", "文化解释口径", "内容负责人", "validating", "mock", "用于展示预发行风险复核流程。"),
  checklist("zk-c4", "反馈接入方案", "数据负责人", "pending", "future", "未来接入试玩反馈、媒体试玩和社区问卷。"),
];

const wukongFeedback: V4FeedbackItem[] = [
  feedback("wk-f1", "性能优化", "negative", "低配与部分场景卡顿、崩溃、配置体验需要复核。", "进入技术问题池。", "real", "2024-08-21"),
  feedback("wk-f2", "战斗体验", "negative", "Boss 难度、判定、键鼠操作和引导反馈集中。", "进入策划拆解。", "real", "2024-08-21"),
  feedback("wk-f3", "剧情文化", "positive", "剧情文化推荐率高，可沉淀解释和社区内容。", "生成 FAQ 和 UGC 选题。", "real", "2024-08-21"),
  feedback("wk-f4", "价格购买", "neutral", "购买预期和低时长评价需要客服口径复核。", "准备客服答复边界。", "derived", "2024-08-20"),
];

const zhongkuiFeedback: V4FeedbackItem[] = [
  feedback("zk-future-1", "试玩反馈", "neutral", "预发行阶段未接入真实玩家反馈。", "未来接入试玩反馈后开启。", "future", "未来"),
  feedback("zk-future-2", "媒体试玩", "neutral", "当前只展示未来接入说明，不展示悟空评论数据。", "未来接入媒体试玩与问卷。", "future", "未来"),
];

const workflowTemplates: Array<Omit<V4Workflow, "source" | "disabledReason" | "priority">> = [
  { key: "version", title: "版本管理", subtitle: "Version Management", description: "跟踪构建健康、版本复核和发布节点。", icon: "package", routeKey: "release" },
  { key: "content", title: "商务与内容管理", subtitle: "Business & Content", description: "沉淀 FAQ、媒体 Brief、KOL 选题和社区解释。", icon: "file", routeKey: "content" },
  { key: "actions", title: "问题与工单中心", subtitle: "Issue & Ticket Hub", description: "把问题转化为工单，跟踪 Owner、状态、下一步和复盘。", icon: "calendar", routeKey: "issues" },
  { key: "dashboard", title: "数据看板", subtitle: "Data Dashboard", description: "查看趋势、问题、信号和数据边界。", icon: "chart", routeKey: "analytics" },
  { key: "feedback", title: "玩家反馈", subtitle: "Player Feedback", description: "分析反馈样本、主题和社区动作建议。", icon: "message", routeKey: "feedback" },
  { key: "report", title: "管理层摘要", subtitle: "Executive Summary", description: "输出管理摘要、核心发现、阶段复盘和发行 Brief。", icon: "clipboard", routeKey: "report" },
];

const wukongWorkflows: V4Workflow[] = workflowTemplates.map((workflow) => ({
  ...workflow,
  source: workflow.key === "feedback" ? "real" : workflow.key === "dashboard" ? "derived" : "mock",
  priority: ["version", "feedback", "report"].includes(workflow.key),
}));

const zhongkuiWorkflows: V4Workflow[] = workflowTemplates.map((workflow) => ({
  ...workflow,
  source: workflow.key === "feedback" ? "future" : workflow.key === "dashboard" ? "mock" : "future",
  disabledReason: workflow.key === "feedback" ? "预发行阶段未接入真实玩家反馈" : undefined,
  priority: ["content", "version", "report"].includes(workflow.key),
}));

export const v4Projects: Record<V4ProjectId, V4ProjectConfig> = {
  wukong: {
    id: "wukong",
    displayName: "Black Myth: Wukong",
    displayNameCn: "黑神话：悟空",
    lifecycle: "launched",
    phase: "上线运营",
    phaseCn: "上线运营",
    version: "1.2.1.0",
    platform: "PC / PS5 / XSX",
    healthStatus: "健康",
    healthStatusCn: "健康",
    statusMetricLabel: "Live Days",
    statusMetricTitle: "上线天数",
    statusMetricValue: WUKONG_LIVE_DAYS_AS_OF_2026_07_07,
    overviewImage: "/project-assets/bg-wukong.jpg",
    theme: { accent: "#55C7A3", accentHover: "#6FE0BA", accentSoft: "rgba(85, 199, 163, 0.16)", accentBorder: "rgba(85, 199, 163, 0.34)", secondary: "#B99352", chartPrimary: "#55C7A3", chartSecondary: "#B99352", chartDanger: "#D94A3A", projectGlow: "rgba(85, 199, 163, 0.18)" },
    phaseOptions: wukongPhaseOptions,
    viewFocus: "玩家反馈、版本健康、问题分派、社区内容和复盘沉淀。",
    boundaryNote: `${WUKONG_SOURCE_BOUNDARY} ${WUKONG_METHOD_BOUNDARY} 内部处理状态、负责人和截止时间为 Mock演示 / 未来接入。`,
    disabledModules: {},
    kpis: wukongKpis,
    trends: fallbackWukongAnalytics.reviewTrend,
    analytics: fallbackWukongAnalytics,
    insights: wukongInsights,
    actions: wukongActions,
    reports: wukongReports,
    signals: wukongSignals,
    timeline: wukongTimeline,
    issues: wukongIssues,
    owners: wukongOwners,
    workflows: wukongWorkflows,
    checklist: wukongChecklist,
    feedback: wukongFeedback,
  },
  zhongkui: {
    id: "zhongkui",
    displayName: "Black Myth: Zhongkui",
    displayNameCn: "黑神话：钟馗",
    lifecycle: "pre_release",
    phase: "开发阶段",
    phaseCn: "开发阶段 / 预发行",
    version: "1.1.0.7",
    platform: "PC / PS5 / XSX / TBD",
    healthStatus: "构建健康",
    healthStatusCn: "构建健康",
    statusMetricLabel: "Release Countdown",
    statusMetricTitle: "上线倒计时",
    statusMetricValue: ZHONGKUI_RELEASE_COUNTDOWN,
    overviewImage: "/project-assets/bg-zhongkui.jpg",
    theme: { accent: "#6F83D8", accentHover: "#9AA8F2", accentSoft: "rgba(111, 131, 216, 0.16)", accentBorder: "rgba(111, 131, 216, 0.36)", secondary: "#B99352", chartPrimary: "#6F83D8", chartSecondary: "#B99352", chartDanger: "#D94A3A", projectGlow: "rgba(111, 131, 216, 0.2)" },
    phaseOptions: zhongkuiPhaseOptions,
    viewFocus: "外部信号、题材理解风险、发行内容准备、媒体 / KOL 预热和未来接入。",
    boundaryNote: "预发行项目未接入上线后反馈样本或行为指标；当前仅展示 Mock演示 / 未来接入。",
    disabledModules: { feedback: "预发行阶段未接入真实玩家反馈" },
    kpis: zhongkuiKpis,
    trends: zhongkuiAnalytics.reviewTrend,
    analytics: zhongkuiAnalytics,
    insights: zhongkuiInsights,
    actions: zhongkuiActions,
    reports: zhongkuiReports,
    signals: zhongkuiSignals,
    timeline: zhongkuiTimeline,
    issues: zhongkuiIssues,
    owners: zhongkuiOwners,
    workflows: zhongkuiWorkflows,
    checklist: zhongkuiChecklist,
    feedback: zhongkuiFeedback,
  },
};

export function createWukongDataSeed(dashboardData: DashboardViewData): V4WukongDataSeed {
  const reviews = dashboardData.allReviews.length ? dashboardData.allReviews : dashboardData.reviews;
  const aggregateTotalReviews = parseMetricValue(dashboardData.kpiMetrics.find((metric) => metric.id === "total-reviews")?.value);
  const aggregateRecommendedReviews = parseMetricValue(dashboardData.kpiMetrics.find((metric) => metric.id === "positive-rate")?.change);
  const aggregateNotRecommendedReviews = parseMetricValue(dashboardData.kpiMetrics.find((metric) => metric.id === "negative-reviews")?.value);
  const aggregateRecommendRate = parseMetricValue(dashboardData.kpiMetrics.find((metric) => metric.id === "positive-rate")?.value);
  const aggregateAvgPlaytimeHours = parseMetricValue(dashboardData.kpiMetrics.find((metric) => metric.id === "avg-playtime-hours")?.value);
  const detailRecommendedReviews = reviews.filter((review) => review.recommendationGroup === "推荐" || review.sentiment === "positive").length;
  const totalReviews = aggregateTotalReviews || reviews.length;
  const recommendedReviews = aggregateRecommendedReviews || detailRecommendedReviews;
  const notRecommendedReviews = aggregateNotRecommendedReviews || Math.max(0, totalReviews - recommendedReviews);
  const recommendRate = totalReviews ? (recommendedReviews / totalReviews) * 100 : 0;
  const avgPlaytimeHours = aggregateAvgPlaytimeHours || (reviews.length ? average(reviews.map((review) => review.playtimeHours)) : 0);
  const reviewTrend = buildReviewTrend(reviews);
  const topicDistribution = buildTopicDistribution(reviews);
  const issueDistribution = topicDistribution.map((item) => ({ ...item, value: item.secondary ?? 0, secondary: item.value, source: "derived" as const })).filter((item) => item.value > 0).sort((a, b) => b.value - a.value).slice(0, 6);
  const sentimentDistribution = [distribution("推荐", recommendedReviews, "real"), distribution("不推荐", notRecommendedReviews, "real")];
  const playtimeDistribution = dashboardData.playtimeDistribution.length ? dashboardData.playtimeDistribution.map((segment) => distribution(simplifyPlaytimeLabel(segment.range), segment.players, "real", segment.notRecommendedReviews, segment.recommendRate)) : fallbackWukongAnalytics.playtimeDistribution;
  const scatterPoints = buildScatterPoints(reviews);
  const reviewEvidence = buildReviewEvidence(reviews);
  const issues = buildIssuesFromDistribution(issueDistribution.length ? issueDistribution : fallbackWukongAnalytics.issueDistribution);
  const feedbackItems = buildFeedbackItems(reviews);

  return {
    updatedAt: dashboardData.updatedAt,
    detailReviewCount: reviews.length,
    totalReviews,
    recommendedReviews,
    notRecommendedReviews,
    recommendRate: aggregateRecommendRate || recommendRate,
    avgPlaytimeHours,
    reviewTrend: reviewTrend.length ? reviewTrend : fallbackWukongAnalytics.reviewTrend,
    topicDistribution: topicDistribution.length ? topicDistribution : fallbackWukongAnalytics.topicDistribution,
    issueDistribution: issueDistribution.length ? issueDistribution : fallbackWukongAnalytics.issueDistribution,
    sentimentDistribution,
    playtimeDistribution,
    scatterPoints: scatterPoints.length ? scatterPoints : fallbackWukongAnalytics.scatterPoints,
    reviewEvidence,
    issues,
    feedback: feedbackItems.length ? feedbackItems : wukongFeedback,
  };
}

export function buildV4Projects(wukongSeed?: V4WukongDataSeed): Record<V4ProjectId, V4ProjectConfig> {
  if (!wukongSeed) return v4Projects;
  const wukong = v4Projects.wukong;
  const highIssues = wukongSeed.issues.filter((item) => item.severity === "high").length;
  const patchedKpis: V4Kpi[] = [
    { ...wukong.kpis[0], value: formatNumber(wukongSeed.totalReviews), change: "聚合统计样本", sparkline: wukongSeed.reviewTrend.map((item) => item.solved + item.issues) },
    { ...wukong.kpis[1], value: wukongSeed.recommendRate.toFixed(1) + "%", change: formatNumber(wukongSeed.recommendedReviews) + " 条推荐", sparkline: wukongSeed.reviewTrend.map((item) => item.momentum) },
    { ...wukong.kpis[2], value: formatNumber(wukongSeed.notRecommendedReviews), change: "进入问题池", sparkline: wukongSeed.reviewTrend.map((item) => item.issues) },
    { ...wukong.kpis[3], value: String(wukongSeed.issues.length), change: String(highIssues) + " 个高优先级", sparkline: wukongSeed.issueDistribution.map((item) => item.value) },
    { ...wukong.kpis[4], value: String(wukong.signals.length), change: "环境扫描" },
    { ...wukong.kpis[5] },
  ];
  const topRisk = wukongSeed.issueDistribution[0]?.label ?? "性能优化";
  const topTopic = wukongSeed.topicDistribution[0]?.label ?? "其他反馈";
  const patchedActions = patchWukongActionsFromSeed(wukong.actions, wukongSeed);
  const patchedQuadrants = buildQuadrantsFromScatter(wukongSeed.scatterPoints, wukongSeed.totalReviews);
  return {
    ...v4Projects,
    wukong: {
      ...wukong,
      boundaryNote: `${WUKONG_SOURCE_NAME}；平台 ${WUKONG_SOURCE_PLATFORM}；聚合统计覆盖 ${WUKONG_AGGREGATE_DATE_RANGE}，共 ${formatNumber(wukongSeed.totalReviews)} 条评论，推荐 ${formatNumber(wukongSeed.recommendedReviews)} / 不推荐 ${formatNumber(wukongSeed.notRecommendedReviews)}，推荐率 ${wukongSeed.recommendRate.toFixed(2)}%；可追溯明细样本 ${formatNumber(wukongSeed.detailReviewCount)} 条，覆盖 ${WUKONG_DETAIL_DATE_RANGE}。${WUKONG_METHOD_BOUNDARY} 内部状态、负责人和截止时间为 Mock演示 / 未来接入。`,
      kpis: patchedKpis,
      trends: wukongSeed.reviewTrend,
      analytics: { reviewTrend: wukongSeed.reviewTrend, topicDistribution: wukongSeed.topicDistribution, issueDistribution: wukongSeed.issueDistribution, sentimentDistribution: wukongSeed.sentimentDistribution, playtimeDistribution: wukongSeed.playtimeDistribution, quadrants: patchedQuadrants.length ? patchedQuadrants : wukongQuadrants, scatterPoints: wukongSeed.scatterPoints, qualityNotes: wukongQualityNotes },
      insights: [
        { title: "推荐率 " + wukongSeed.recommendRate.toFixed(1) + "% ，当前高风险主题集中在" + topRisk, subtitle: `${WUKONG_SOURCE_NAME} 聚合统计显示 ${topTopic} 评论量最高；建议先复核负向主题，再进入版本修复队列。`, action: "进入问题与工单", tone: "amber", source: "derived", routeKey: "issues" },
        ...wukongInsights.slice(1),
      ],
      actions: patchedActions,
      reports: wukongReports,
      issues: wukongSeed.issues,
      feedback: wukongSeed.feedback,
    },
  };
}

function buildReviewTrend(reviews: Review[]): V4TrendPoint[] {
  const groups = new Map<string, Review[]>();
  reviews.forEach((review) => {
    const key = review.createdAt || "未知日期";
    const list = groups.get(key) ?? [];
    list.push(review);
    groups.set(key, list);
  });
  return Array.from(groups.entries()).sort(([a], [b]) => a.localeCompare(b)).slice(-8).map(([date, list]) => {
    const recommended = list.filter((review) => review.recommendationGroup === "推荐" || review.sentiment === "positive").length;
    const negative = Math.max(0, list.length - recommended);
    return { label: formatMonthDay(date), momentum: list.length ? Math.round((recommended / list.length) * 100) : 0, issues: negative, solved: recommended };
  });
}

function buildTopicDistribution(reviews: Review[]): V4DistributionPoint[] {
  const groups = new Map<string, Review[]>();
  reviews.forEach((review) => {
    const key = review.topic || "其他反馈";
    const list = groups.get(key) ?? [];
    list.push(review);
    groups.set(key, list);
  });
  return Array.from(groups.entries()).map(([topic, list]) => {
    const recommended = list.filter((review) => review.recommendationGroup === "推荐" || review.sentiment === "positive").length;
    const negative = Math.max(0, list.length - recommended);
    return distribution(topic, list.length, "real", negative, list.length ? Math.round((recommended / list.length) * 100) : 0);
  }).sort((a, b) => b.value - a.value).slice(0, 8);
}

function buildScatterPoints(reviews: Review[]): V4ScatterPoint[] {
  const groups = new Map<string, Review[]>();

  reviews.forEach((review) => {
    const topic = review.topic || "其他反馈";
    const segment = review.userSegmentGroup || review.userSegment || "未分层";
    const key = `${topic}::${segment}`;
    const list = groups.get(key) ?? [];
    list.push(review);
    groups.set(key, list);
  });

  return Array.from(groups.entries())
    .map(([key, list], index): V4ScatterPoint => {
      const [topic, segment] = key.split("::");
      const playtimeHours = average(list.map((review) => review.playtimeHours));
      const sentimentScore = average(list.map(reviewSentimentScore));
      const recommended = list.filter((review) => review.recommendationGroup === "推荐" || review.sentiment === "positive").length;
      const recommendRate = list.length ? Math.round((recommended / list.length) * 100) : 0;
      const polarity: V4Sentiment = sentimentScore > 0.2 ? "positive" : sentimentScore < -0.2 ? "negative" : "neutral";
      const quadrant = quadrantForPoint(playtimeHours, sentimentScore);
      const priority: V4Priority = polarity === "negative" && list.length >= 100 ? "high" : polarity === "negative" ? "medium" : "low";

      return {
        id: `wk-scatter-${index + 1}`,
        label: `${topic} · ${segment}`,
        topic,
        playtimeHours: Number(playtimeHours.toFixed(1)),
        sentimentScore: Number(sentimentScore.toFixed(2)),
        reviewCount: list.length,
        recommendRate,
        quadrant,
        polarity,
        priority,
        ownerRole: ownerForTopic(topic),
        source: "real",
        action: actionForTopic(topic),
        description: `${segment}中的${topic}样本聚合点，来自 ${WUKONG_SOURCE_NAME} 聚合统计和明细样本。`,
      };
    })
    .sort((a, b) => b.reviewCount - a.reviewCount)
    .slice(0, 36);
}

function buildQuadrantsFromScatter(points: V4ScatterPoint[], totalReviews: number): V4Quadrant[] {
  if (!points.length) return [];

  return wukongQuadrants.map((quadrant) => {
    const quadrantPoints = points.filter((point) => point.quadrant === quadrant.id);
    if (!quadrantPoints.length) return quadrant;

    const count = quadrantPoints.reduce((sum, point) => sum + point.reviewCount, 0);
    const topTopics = Array.from(new Set(quadrantPoints.sort((a, b) => b.reviewCount - a.reviewCount).map((point) => point.topic))).slice(0, 3);

    return {
      ...quadrant,
      count,
      share: totalReviews ? Number(((count / totalReviews) * 100).toFixed(1)) : quadrant.share,
      topTopics: topTopics.length ? topTopics : quadrant.topTopics,
      ownerRole: summarizeOwners(quadrantPoints) || quadrant.ownerRole,
      action: summarizeQuadrantAction(quadrant.id, topTopics),
    };
  });
}

function buildIssuesFromDistribution(items: V4DistributionPoint[]): V4Issue[] {
  return items.slice(0, 6).map((item, index) => {
    const topic = item.label;
    const negativeCount = item.value;
    const totalCount = item.secondary ?? negativeCount;
    const severity: V4Severity = negativeCount >= 500 || (item.rate ?? 100) < 65 ? "high" : negativeCount >= 100 ? "medium" : "low";
    const ownerRole = ownerForTopic(topic);
    const type = typeForTopic(topic);
    const nextIssue = issue("#WK-" + String(index + 1).padStart(3, "0"), topic + "反馈需要结构化复核", severity, severity, index === 0 ? "validating" : index === 1 ? "assigned" : index === 2 ? "processing" : "watching", ownerRole, index < 2 ? String(index + 2) + " 小时前" : String(index) + " 天前", "derived", type, formatNumber(totalCount) + " 条相关评论，其中 " + formatNumber(negativeCount) + " 条进入负向复核线索。", actionForTopic(topic), `由 ${WUKONG_SOURCE_NAME} 的主题分布和推荐状态推导，需结合内部数据复核。`, workflowForTopic(topic));
    return {
      ...nextIssue,
      quadrantId: quadrantForTopic(topic, severity),
      relatedChart: "主题分布 / 问题分布 / 时长 x 情绪散点 / 玩家四象限",
      nextStep: nextStepForTopic(topic),
      relatedActionId: actionIdForTopic(topic),
    };
  });
}

function buildFeedbackItems(reviews: Review[]): V4FeedbackItem[] {
  return [...reviews]
    .filter((review) => review.content && review.content.trim().length > 0)
    .sort((a, b) => b.attentionScore - a.attentionScore)
    .slice(0, 24)
    .map((review, index) => {
      const topic = review.topic || "其他反馈";
      const sentimentScore = reviewSentimentScore(review);
      const quadrantId = quadrantForPoint(review.playtimeHours, sentimentScore);

      return {
        ...feedback(review.id || "wk-feedback-" + String(index + 1), topic, review.sentiment, truncate(review.content, 118), review.suggestedAction || actionForTopic(topic), "real", review.createdAt || "未知日期"),
        reviewId: review.id,
        recommendation: normalizeEvidenceRecommendation(review),
        playtimeHours: Number.isFinite(review.playtimeHours) ? Number(review.playtimeHours.toFixed(1)) : undefined,
        quadrantId,
        dataBoundary: `${WUKONG_SOURCE_NAME} 明细样本；用于反馈筛选和证据追溯，不直接推断销量、退款、留存或 ROI。`,
        relatedActionId: actionIdForTopic(topic),
      };
    });
}

function buildReviewEvidence(reviews: Review[]): V4ReviewEvidence[] {
  const evidenceByTopic = new Map<string, Review>();

  [...reviews]
    .filter((review) => review.content && review.content.trim().length > 0)
    .sort((a, b) => b.attentionScore - a.attentionScore)
    .forEach((review) => {
      const topic = review.topic || "其他反馈";
      if (!evidenceByTopic.has(topic)) evidenceByTopic.set(topic, review);
    });

  return Array.from(evidenceByTopic.entries()).map(([topic, review]) => ({
    topic,
    reviewId: review.id,
    excerpt: truncate(review.content, 96),
    reviewText: review.content,
    recommendation: normalizeEvidenceRecommendation(review),
    playtimeHours: Number.isFinite(review.playtimeHours) ? Number(review.playtimeHours.toFixed(1)) : undefined,
    createdAt: review.createdAt || undefined,
    source: "real",
    dataBoundary: `${WUKONG_SOURCE_NAME} 明细样本 ${formatNumber(WUKONG_DETAIL_REVIEW_COUNT)} 条；用于问题发现、证据追溯和方向性复核，不能直接推断销量、退款、留存或 ROI。`,
  }));
}

function patchWukongActionsFromSeed(actions: V4ActionItem[], seed: V4WukongDataSeed): V4ActionItem[] {
  return actions.map((action) => {
    const issue = seed.issues.find((item) => item.relatedActionId === action.id) ?? seed.issues.find((item) => item.id === action.relatedIssueId);
    const evidence = findEvidenceForAction(action, seed.reviewEvidence);

    if (!issue && !evidence) return action;

    const relatedIssueId = issue?.id ?? action.relatedIssueId;
    const sourceIssueId = issue?.id ?? action.sourceIssueId;
    const relatedRoutes = {
      ...action.relatedRoutes,
      issue: sourceIssueId,
      feedback: evidence?.reviewId ?? action.relatedRoutes.feedback,
      analytics: issue?.relatedChart ?? action.relatedRoutes.analytics,
    };

    return {
      ...action,
      evidence: issue?.evidence ?? action.evidence,
      sourceIssueId,
      relatedIssueId,
      sourceCommentId: evidence?.reviewId ?? action.sourceCommentId,
      sourceCommentExcerpt: evidence?.excerpt ?? action.sourceCommentExcerpt,
      sourceReviewText: evidence?.reviewText ?? action.sourceReviewText,
      sourceReviewMeta: evidence ? {
        ...action.sourceReviewMeta,
        reviewId: evidence.reviewId,
        recommendation: evidence.recommendation,
        playtimeHours: evidence.playtimeHours,
        topic: evidence.topic,
        createdAt: evidence.createdAt,
        dataBoundary: evidence.dataBoundary,
      } : action.sourceReviewMeta,
      relatedRoutes,
    };
  });
}

function findEvidenceForAction(action: V4ActionItem, evidenceItems: V4ReviewEvidence[]): V4ReviewEvidence | undefined {
  const candidates = evidenceTopicCandidates(action);
  return candidates
    .map((candidate) => evidenceItems.find((item) => item.topic.includes(candidate) || candidate.includes(item.topic)))
    .find((item): item is V4ReviewEvidence => Boolean(item));
}

function evidenceTopicCandidates(action: V4ActionItem): string[] {
  if (action.id === "wk-a1") return ["性能优化", "配置", "卡顿"];
  if (action.id === "wk-a2") return ["价格购买", "性能优化", "战斗体验"];
  if (action.id === "wk-a3") return ["战斗体验", "地图", "引导"];
  if (action.id === "wk-a4") return ["剧情文化", "美术音乐", "内容期待"];
  return [action.category, action.finding];
}

function normalizeEvidenceRecommendation(review: Review): V4ReviewEvidence["recommendation"] {
  if (review.recommendationGroup === "推荐" || review.sentiment === "positive") return "推荐";
  if (review.recommendationGroup === "不推荐" || review.sentiment === "negative") return "不推荐";
  return "不可用";
}

function ownerForTopic(topic: string): string {
  if (/性能|配置|安装|崩溃|卡顿/.test(topic)) return "技术负责人";
  if (/战斗|剧情|地图|引导|玩法/.test(topic)) return "策划负责人";
  if (/价格|购买|退款|客服/.test(topic)) return "客服负责人";
  if (/美术|音乐|内容/.test(topic)) return "内容负责人";
  return "社区负责人";
}

function summarizeOwners(points: V4ScatterPoint[]): string {
  return Array.from(new Set(points.map((point) => point.ownerRole))).slice(0, 2).join(" / ");
}

function summarizeQuadrantAction(quadrantId: V4Quadrant["id"], topTopics: string[]): string {
  const topicText = topTopics.length ? topTopics.join("、") : "相关主题";
  if (quadrantId === "early_churn_risk") return `建议优先复核${topicText}，拆分首小时体验、配置和购买预期线索。`;
  if (quadrantId === "deep_experience_issue") return `建议将${topicText}进入版本复盘，验证深度体验和系统性问题。`;
  if (quadrantId === "initial_positive") return `建议围绕${topicText}沉淀新手 FAQ、攻略入口和轻量内容触达。`;
  if (quadrantId === "core_advocate") return `建议筛选${topicText}正向样本，生成 UGC、KOL 和媒体 Brief 候选。`;
  return "等待未来反馈接入后再生成玩家分层行动。";
}

function workflowForTopic(topic: string): V4Issue["relatedWorkflow"] {
  if (/性能|配置|安装|崩溃|卡顿/.test(topic)) return "release";
  if (/剧情|文化|美术|音乐|内容/.test(topic)) return "content";
  if (/社区|舆情|传播|外部/.test(topic)) return "signals";
  return "issues";
}

function quadrantForPoint(playtimeHours: number, sentimentScore: number): V4PlayerSegmentId {
  const isLowPlaytime = playtimeHours < 10;
  const isPositive = sentimentScore >= 0;

  if (isLowPlaytime && !isPositive) return "early_churn_risk";
  if (!isLowPlaytime && !isPositive) return "deep_experience_issue";
  if (isLowPlaytime && isPositive) return "initial_positive";
  return "core_advocate";
}

function quadrantForTopic(topic: string, severity: V4Severity): V4Issue["quadrantId"] {
  if (/性能|价格|购买|退款/.test(topic)) return "early_churn_risk";
  if (/战斗|地图|引导/.test(topic) && severity === "high") return "deep_experience_issue";
  if (/剧情|文化|美术|音乐|内容/.test(topic)) return "core_advocate";
  return severity === "high" ? "deep_experience_issue" : "initial_positive";
}

function actionIdForTopic(topic: string): string {
  if (/性能|配置|安装|崩溃|卡顿/.test(topic)) return "wk-a1";
  if (/价格|购买|退款/.test(topic)) return "wk-a2";
  if (/战斗|地图|引导|玩法/.test(topic)) return "wk-a3";
  if (/剧情|文化|美术|音乐|内容/.test(topic)) return "wk-a4";
  return "wk-a5";
}

function nextStepForTopic(topic: string): string {
  if (/性能|配置|安装|崩溃|卡顿/.test(topic)) return "技术负责人复核配置、帧率、崩溃和补丁反馈，社区侧准备 FAQ 边界。";
  if (/战斗|地图|引导|玩法/.test(topic)) return "策划负责人拆分 Boss、判定、键鼠操作和首小时引导，进入版本复盘。";
  if (/剧情|文化|美术|音乐|内容/.test(topic)) return "社区负责人筛选正向素材，生成 UGC / KOL / 媒体 Brief 候选。";
  if (/价格|购买|退款/.test(topic)) return "客服与社区复核购买预期答复边界，避免直接推断退款规模。";
  return "责任团队复核样本证据后更新处理状态。";
}

function reviewSentimentScore(review: Review): number {
  if (Number.isFinite(review.sentimentScore) && review.sentimentScore !== 0) return review.sentimentScore;
  if (review.recommendationGroup === "推荐" || review.sentiment === "positive") return 0.7;
  if (review.recommendationGroup === "不推荐" || review.sentiment === "negative") return -0.7;
  return 0;
}

function typeForTopic(topic: string): string {
  if (/性能|配置|安装|崩溃|卡顿/.test(topic)) return "性能稳定性";
  if (/战斗/.test(topic)) return "战斗体验";
  if (/剧情|文化/.test(topic)) return "剧情理解";
  if (/价格|购买|退款/.test(topic)) return "购买预期";
  if (/美术|音乐|内容/.test(topic)) return "内容素材机会";
  return "其他待拆解";
}

function actionForTopic(topic: string): string {
  if (/性能|配置|安装|崩溃|卡顿/.test(topic)) return "建议技术复核配置、帧率、崩溃和补丁反馈。";
  if (/战斗/.test(topic)) return "建议策划拆解 Boss 难度、判定和首小时引导。";
  if (/剧情|文化/.test(topic)) return "建议沉淀剧情解释和社区 FAQ。";
  if (/价格|购买|退款/.test(topic)) return "建议客服与社区复核购买预期答复边界。";
  return "建议观察并进入复盘。";
}

function simplifyPlaytimeLabel(label: string): string {
  return label.replace(/\(.+?\)/g, "").trim();
}

function parseMetricValue(value: string | undefined): number {
  if (!value) return 0;
  const match = value.replace(/,/g, "").match(/\d+(?:\.\d+)?/);
  return match ? Number(match[0]) : 0;
}

function average(values: number[]): number {
  const usable = values.filter((value) => Number.isFinite(value));
  if (!usable.length) return 0;
  return usable.reduce((sum, value) => sum + value, 0) / usable.length;
}

function formatMonthDay(date: string): string {
  const match = date.match(/\d{4}-(\d{2})-(\d{2})/);
  return match ? match[1] + "-" + match[2] : date;
}

function formatNumber(value: number): string {
  return Math.round(value).toLocaleString("zh-CN");
}

function truncate(value: string, maxLength: number): string {
  return value.length > maxLength ? value.slice(0, maxLength) + "..." : value;
}
