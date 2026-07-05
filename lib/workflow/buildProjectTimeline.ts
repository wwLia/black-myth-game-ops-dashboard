import { groupBy, isNegativeReview } from "@/lib/analytics/calculateThemes";
import type { Review } from "@/types/dashboard";
import type { Issue } from "@/types/issue";
import type { ExternalSignal, GameProject } from "@/types/project";
import type { ProjectTimelineCurvePoint, ProjectTimelineData, ProjectTimelineEvent } from "@/types/timeline";

type BuildProjectTimelineInput = {
  project: GameProject;
  reviews: Review[];
  issues: Issue[];
  signals: ExternalSignal[];
  timelineSignalIds?: string[];
};

const STEAM_WUKONG_URL = "https://store.steampowered.com/app/2358720/Black_Myth_Wukong/";
const STEAMDB_WUKONG_URL = "https://steamdb.info/app/2358720/charts/";
const POLYGON_WUKONG_URL = "https://www.polygon.com/news/441851/black-myth-wukong-steam-charts";

export function buildProjectTimeline({
  project,
  reviews,
  issues,
  signals,
  timelineSignalIds = [],
}: BuildProjectTimelineInput): ProjectTimelineData {
  if (project.lifecycle === "pre_release") {
    return buildPreReleaseTimeline(project);
  }

  return buildLaunchedTimeline(project, reviews, issues, signals, timelineSignalIds);
}

function buildLaunchedTimeline(
  project: GameProject,
  reviews: Review[],
  issues: Issue[],
  signals: ExternalSignal[],
  timelineSignalIds: string[],
): ProjectTimelineData {
  const datedReviews = reviews.filter((review) => isDate(review.createdAt));
  const reviewsByDate = groupBy(datedReviews, (review) => review.createdAt.slice(0, 10));
  const sortedDates = Array.from(reviewsByDate.keys()).sort();
  const sampledDates = sampleDates(sortedDates, 10);
  const highIssuesByDate = groupBy(
    issues
      .filter((issue) => isDate(issue.representativeReview.createdAt) && issue.impactLevel === "高")
      .map((issue) => ({
        date: issue.representativeReview.createdAt.slice(0, 10),
        issue,
      })),
    (entry) => entry.date,
  );

  const curvePoints = sampledDates.flatMap((date): ProjectTimelineCurvePoint[] => {
    const dateReviews = reviewsByDate.get(date) ?? [];
    const negativeCount = dateReviews.filter(isNegativeReview).length;
    const recommended = dateReviews.filter((review) => review.recommendationGroup === "推荐").length;
    const recommendRate = dateReviews.length ? Number(((recommended / dateReviews.length) * 100).toFixed(1)) : 0;

    return [
      {
        projectId: project.id,
        date,
        metric: "review_count",
        value: dateReviews.length,
        sourceType: "Dataset Derived",
      },
      {
        projectId: project.id,
        date,
        metric: "negative_reviews",
        value: negativeCount,
        sourceType: "Dataset Derived",
      },
      {
        projectId: project.id,
        date,
        metric: "recommend_rate",
        value: recommendRate,
        sourceType: "Dataset Derived",
      },
      {
        projectId: project.id,
        date,
        metric: "high_priority_issues",
        value: highIssuesByDate.get(date)?.length ?? 0,
        sourceType: "Dataset Derived",
      },
    ];
  });

  const firstSampleDate = sortedDates[0];
  const lastSampleDate = sortedDates[sortedDates.length - 1];
  const peakReviewDate = getPeakReviewDate(reviewsByDate);
  const peakNegativeDate = getPeakNegativeDate(reviewsByDate);
  const topIssue = issues.find((issue) => issue.impactLevel === "高") ?? issues[0];
  const signalEvents = signals
    .filter((signal) => timelineSignalIds.includes(signal.signal_id))
    .map((signal): ProjectTimelineEvent => ({
      id: `timeline-signal-${signal.signal_id}`,
      projectId: project.id,
      date: normalizeSignalDate(signal.published_at),
      title: signal.title,
      description: signal.suggested_action,
      eventType: signal.signal_type.includes("KOL") ? "kol" : signal.risk_or_opportunity === "风险" ? "community" : "media",
      sourceType: signal.data_source_type === "Public Reference" ? "Public Reference" : signal.data_source_type,
      sourceName: signal.source,
      sourceUrl: signal.link,
      sourceNote: signal.link ? undefined : "待人工补充公开来源",
      confidence: signal.data_source_type === "Mock" ? "mock" : "medium",
      relatedMetrics: {
        externalSignalCount: 1,
      },
      relatedWorkflow: signal.risk_or_opportunity === "机会" ? "publishing" : "signals",
      dataBoundaryNote: `${signal.data_source_type} 外部信号；用于工作流联动示意，不替代内部数据结论。`,
    }));

  const events: ProjectTimelineEvent[] = [
    {
      id: "wukong-steam-launch",
      projectId: project.id,
      date: "2024-08-20",
      title: "Steam 商店上线节点",
      description: "黑神话：悟空已上线项目节点，用于连接后续公开平台与评论样本分析。",
      eventType: "launch",
      sourceType: "Platform",
      sourceName: "Steam Store",
      sourceUrl: STEAM_WUKONG_URL,
      confidence: "high",
      relatedWorkflow: "overview",
      dataBoundaryNote: "公开平台页面来源；不推断销量、退款、留存或 ROI。",
    },
    {
      id: "wukong-steamdb-reference",
      projectId: project.id,
      date: "2024-08-20",
      title: "SteamDB 公共热度参考节点",
      description: "用于提示上线期公开在线峰值/趋势可作为外部参考，具体口径需人工复核。",
      eventType: "platform",
      sourceType: "Public Reference",
      sourceName: "SteamDB",
      sourceUrl: STEAMDB_WUKONG_URL,
      confidence: "medium",
      relatedWorkflow: "data",
      dataBoundaryNote: "公开参考来源；仅用于时间线语境，不作为内部运营 KPI。",
    },
    {
      id: "wukong-media-steam-charts",
      projectId: project.id,
      date: "2024-08-20",
      title: "行业媒体记录 Steam 热度讨论",
      description: "公开媒体报道可作为发行复盘中的外部事件参照，具体数值口径建议复核原始平台。",
      eventType: "media",
      sourceType: "Media",
      sourceName: "Polygon",
      sourceUrl: POLYGON_WUKONG_URL,
      confidence: "medium",
      relatedWorkflow: "signals",
      dataBoundaryNote: "媒体公开报道来源；不替代 Steam/SteamDB 平台原始口径。",
    },
    firstSampleDate
      ? {
          id: "wukong-review-sample-start",
          projectId: project.id,
          date: firstSampleDate,
          title: "评论样本开始进入本地数据集",
          description: "当前项目中真实 Steam 评论样本的最早发布日期，用于定义本地样本覆盖边界。",
          eventType: "review",
          sourceType: "Dataset Derived",
          sourceName: "本地 Steam 评论样本",
          sourceNote: "由 public/data/wukong_reviews_sample.json 的评论发布日期推导。",
          confidence: "high",
          relatedMetrics: {
            reviewCount: reviewsByDate.get(firstSampleDate)?.length ?? 0,
          },
          relatedWorkflow: "data",
          dataBoundaryNote: "真实样本的本地数据推导节点，不代表 Steam 全量评论。",
        }
      : undefined,
    peakReviewDate
      ? {
          id: "wukong-review-peak",
          projectId: project.id,
          date: peakReviewDate,
          title: "评论样本高峰日",
          description: "当前本地样本中评论数量最集中的日期，建议与版本、社区和外部事件交叉复核。",
          eventType: "review",
          sourceType: "Dataset Derived",
          sourceName: "本地 Steam 评论样本",
          sourceNote: "由评论发布日期聚合计算得到。",
          confidence: "high",
          relatedMetrics: {
            reviewCount: reviewsByDate.get(peakReviewDate)?.length ?? 0,
          },
          relatedWorkflow: "review",
          dataBoundaryNote: "分析推导节点；仅代表当前样本，不代表 Steam 全量趋势。",
        }
      : undefined,
    peakNegativeDate
      ? {
          id: "wukong-negative-peak",
          projectId: project.id,
          date: peakNegativeDate,
          title: "不推荐评论集中日",
          description: "当前本地样本中负向/不推荐评论相对集中的日期，建议进入问题复核。",
          eventType: "issue",
          sourceType: "Dataset Derived",
          sourceName: "本地 Steam 评论样本",
          sourceNote: "由不推荐评论聚合推导。",
          confidence: "high",
          relatedMetrics: {
            negativeCount: reviewsByDate.get(peakNegativeDate)?.filter(isNegativeReview).length ?? 0,
          },
          relatedWorkflow: "issues",
          dataBoundaryNote: "分析推导节点；不直接推断退款、留存或销量。",
        }
      : undefined,
    topIssue
      ? {
          id: `wukong-issue-${topIssue.id}`,
          projectId: project.id,
          date: isDate(topIssue.representativeReview.createdAt)
            ? topIssue.representativeReview.createdAt.slice(0, 10)
            : lastSampleDate ?? "2024-08-20",
          title: `${topIssue.issue_id} 进入复盘观察`,
          description: topIssue.title,
          eventType: "issue",
          sourceType: "Dataset Derived",
          sourceName: "Issue Center 派生工单",
          sourceNote: "由评论主题聚合、风险标签和 Mock 状态流转推导。",
          confidence: "high",
          relatedMetrics: {
            issueCount: 1,
            reviewCount: topIssue.reviewCount,
          },
          relatedWorkflow: "issues",
          dataBoundaryNote: "Issue 为分析推导 + Mock 工作流状态，不代表真实内部工单。",
        }
      : undefined,
    ...signalEvents,
    lastSampleDate && lastSampleDate !== firstSampleDate
      ? {
          id: "wukong-review-sample-end",
          projectId: project.id,
          date: lastSampleDate,
          title: "评论样本当前覆盖结束点",
          description: "用于提醒当前看板仅覆盖本地样本时间窗，后续需要接入自动更新链路。",
          eventType: "review",
          sourceType: "Dataset Derived",
          sourceName: "本地 Steam 评论样本",
          sourceNote: "由 public/data/wukong_reviews_sample.json 的评论发布日期推导。",
          confidence: "high",
          relatedWorkflow: "data",
          dataBoundaryNote: "数据边界节点；不代表 Steam 评论全量截止时间。",
        }
      : undefined,
  ].filter((event): event is ProjectTimelineEvent => Boolean(event));

  return {
    events: sortEvents(events),
    curvePoints,
  };
}

function buildPreReleaseTimeline(project: GameProject): ProjectTimelineData {
  const curvePoints: ProjectTimelineCurvePoint[] = [
    ["2026-01-15", "mock_attention", 42],
    ["2026-02-15", "mock_attention", 58],
    ["2026-03-15", "mock_media_signal", 36],
    ["2026-04-15", "mock_media_signal", 64],
    ["2026-05-15", "mock_publishing_opportunity", 46],
    ["2026-06-15", "mock_publishing_opportunity", 72],
    ["2026-07-15", "mock_attention", 78],
  ].map(([date, metric, value]) => ({
    projectId: project.id,
    date: String(date),
    metric: metric as ProjectTimelineCurvePoint["metric"],
    value: Number(value),
    sourceType: "Mock",
  }));

  const events: ProjectTimelineEvent[] = [
    {
      id: "zhongkui-mock-reveal",
      projectId: project.id,
      date: "2026-01-15",
      title: "项目公开 / 官方预告节点",
      description: "预发行项目公开节点结构示意，用于组织素材、渠道和外部沟通准备。",
      eventType: "mock",
      sourceType: "Mock",
      sourceName: "Mock 预发行排期",
      confidence: "mock",
      relatedWorkflow: "publishing",
      dataBoundaryNote: "Mock 演示节点，不支持真实业务结论。",
    },
    {
      id: "zhongkui-mock-visual-assets",
      projectId: project.id,
      date: "2026-02-15",
      title: "视觉资产传播节点",
      description: "准备视觉资产拆解、媒体图包、KOL 解读素材和社区内容方向。",
      eventType: "brief",
      sourceType: "Mock",
      sourceName: "Mock 发行工作流",
      confidence: "mock",
      relatedWorkflow: "publishing",
      dataBoundaryNote: "Mock 演示节点，不代表真实素材计划。",
    },
    {
      id: "zhongkui-mock-media",
      projectId: project.id,
      date: "2026-03-15",
      title: "媒体 / KOL 关注节点",
      description: "以 Mock 外部信号模拟媒体与 KOL 讨论主题，用于排练 Brief 生成流程。",
      eventType: "kol",
      sourceType: "Mock",
      sourceName: "Mock 外部信号",
      confidence: "mock",
      relatedMetrics: {
        externalSignalCount: 1,
      },
      relatedWorkflow: "signals",
      dataBoundaryNote: "Mock 信号，不代表真实热度。",
    },
    {
      id: "zhongkui-mock-culture-risk",
      projectId: project.id,
      date: "2026-04-15",
      title: "文化理解风险评估节点",
      description: "围绕东方神话意象、海外理解成本和本地化 FAQ 进行预研。",
      eventType: "issue",
      sourceType: "Mock",
      sourceName: "Mock 风险评估",
      confidence: "mock",
      relatedWorkflow: "issues",
      dataBoundaryNote: "预发行风险假设，需未来结合真实市场反馈验证。",
    },
    {
      id: "zhongkui-mock-agency-brief",
      projectId: project.id,
      date: "2026-05-15",
      title: "代理商 Brief 准备节点",
      description: "准备媒体、代理商和社区运营可复用的叙事主轴、FAQ 与素材建议。",
      eventType: "brief",
      sourceType: "Mock",
      sourceName: "Mock Brief 工作流",
      confidence: "mock",
      relatedWorkflow: "publishing",
      dataBoundaryNote: "Mock 演示节点，不代表真实商务同步材料。",
    },
    {
      id: "zhongkui-future-wishlist",
      projectId: project.id,
      date: "2026-06-15",
      title: "愿望单 / 预约 / PV 数据未来接入",
      description: "预留愿望单、预约、PV 播放、社媒讨论和媒体报道接入位。",
      eventType: "future",
      sourceType: "Future Integration",
      sourceName: "未来可接入数据",
      confidence: "mock",
      relatedWorkflow: "data",
      dataBoundaryNote: "未来接入说明，不产生当前真实业务结论。",
    },
    {
      id: "zhongkui-future-post-launch",
      projectId: project.id,
      date: "2026-07-15",
      title: "上线后评论与行为数据未来接入",
      description: "上线后才可接入 Steam 评论、游戏时长、客服工单和内部版本节点。",
      eventType: "future",
      sourceType: "Future Integration",
      sourceName: "未来可接入数据",
      confidence: "mock",
      relatedWorkflow: "data",
      dataBoundaryNote: "钟馗当前不展示 Steam 评论、推荐率、游戏时长或上线后玩家工单。",
    },
  ];

  return {
    events,
    curvePoints,
  };
}

function sampleDates(dates: string[], maxCount: number): string[] {
  if (dates.length <= maxCount) {
    return dates;
  }

  const step = (dates.length - 1) / (maxCount - 1);
  return Array.from({ length: maxCount }, (_, index) => dates[Math.round(index * step)]).filter(
    (date, index, selected) => selected.indexOf(date) === index,
  );
}

function getPeakReviewDate(groups: Map<string, Review[]>): string | undefined {
  return Array.from(groups.entries()).sort((a, b) => b[1].length - a[1].length)[0]?.[0];
}

function getPeakNegativeDate(groups: Map<string, Review[]>): string | undefined {
  return Array.from(groups.entries()).sort(
    (a, b) => b[1].filter(isNegativeReview).length - a[1].filter(isNegativeReview).length,
  )[0]?.[0];
}

function sortEvents(events: ProjectTimelineEvent[]): ProjectTimelineEvent[] {
  return [...events].sort((a, b) => dateRank(a.date) - dateRank(b.date));
}

function dateRank(date: string): number {
  const parsed = Date.parse(date);
  return Number.isNaN(parsed) ? Number.MAX_SAFE_INTEGER : parsed;
}

function normalizeSignalDate(date: string): string {
  return isDate(date) ? date.slice(0, 10) : "2026-07-03";
}

function isDate(date: string): boolean {
  return /^\d{4}-\d{2}-\d{2}/.test(date);
}
