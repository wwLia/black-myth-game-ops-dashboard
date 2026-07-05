import type {
  DashboardFilters,
  PlaytimeDistributionSegment,
  Review,
  TopicDistributionPoint,
} from "@/types/dashboard";
import type { Issue } from "@/types/issue";

const ALL = "全部";

export type DataBoundary = {
  totalSamples: number;
  filteredSamples: number;
  dateRange: string;
  filterText: string;
};

export function calculateDataBoundary(
  allReviews: Review[],
  filteredReviews: Review[],
  filters: DashboardFilters,
): DataBoundary {
  const dateRange = getDateRange(allReviews);
  const filterText = [
    filters.recommendation !== ALL ? `推荐=${filters.recommendation}` : "",
    filters.sentiment !== ALL ? `情绪=${filters.sentiment}` : "",
    filters.topic !== ALL ? `主题=${filters.topic}` : "",
    filters.user_segment !== ALL ? `时长分层=${filters.user_segment}` : "",
    filters.urgency !== ALL ? `优先级=${filters.urgency}` : "",
    filters.dateRange !== ALL ? `日期=${filters.dateRange}` : "",
    filters.quadrant !== ALL ? `四象限=${quadrantName(filters.quadrant)}` : "",
  ].filter(Boolean);

  return {
    totalSamples: allReviews.length,
    filteredSamples: filteredReviews.length,
    dateRange,
    filterText: filterText.length ? `${filterText.join("；")}；当前 ${formatNumber(filteredReviews.length)} 条` : `全部 Steam 评论；当前 ${formatNumber(filteredReviews.length)} 条`,
  };
}

export function calculateTopicDistribution(reviews: Review[]): TopicDistributionPoint[] {
  const topicCounts = groupBy(reviews, (review) => review.topic || "其他反馈");

  return Array.from(topicCounts.entries())
    .map(([topic, topicReviews], index): TopicDistributionPoint => {
      const reviewCount = topicReviews.length;
      const recommendedReviews = topicReviews.filter((review) => review.recommendationGroup === "推荐").length;
      const notRecommendedReviews = topicReviews.filter((review) => review.recommendationGroup === "不推荐").length;

      return {
        id: `filtered-topic-${index}`,
        source_type: "real",
        topic,
        reviewCount,
        recommendedReviews,
        notRecommendedReviews,
        recommendRate: reviewCount ? Number(((recommendedReviews / reviewCount) * 100).toFixed(1)) : 0,
      };
    })
    .sort((a, b) => b.reviewCount - a.reviewCount);
}

export function calculatePlaytimeDistribution(reviews: Review[]): PlaytimeDistributionSegment[] {
  const segmentOrder = ["尝鲜用户", "轻度体验", "核心推进", "深度玩家"];
  const segmentCounts = groupBy(reviews, (review) => review.userSegmentGroup || "未分层");
  const orderedSegments = [
    ...segmentOrder.filter((segment) => segmentCounts.has(segment)),
    ...Array.from(segmentCounts.keys()).filter((segment) => !segmentOrder.includes(segment)).sort(),
  ];
  const total = reviews.length || 1;

  return orderedSegments.map((segment, index) => {
    const segmentReviews = segmentCounts.get(segment) ?? [];
    const count = segmentReviews.length;
    const recommendedReviews = segmentReviews.filter((review) => review.recommendationGroup === "推荐").length;
    const notRecommendedReviews = segmentReviews.filter((review) => review.recommendationGroup === "不推荐").length;

    return {
      id: `filtered-playtime-${index}`,
      source_type: "real",
      range: segment,
      players: count,
      recommendedReviews,
      notRecommendedReviews,
      recommendRate: count ? Number(((recommendedReviews / count) * 100).toFixed(1)) : 0,
      percentage: Number(((count / total) * 100).toFixed(1)),
      segment,
    };
  });
}

export function getTopNegativeTopic(reviews: Review[]): string {
  const negativeReviews = reviews.filter(isNegativeReview);
  return topEntries(countBy(negativeReviews, (review) => review.topic || "其他反馈"), 1)[0]?.[0] ?? "暂无明显负面主题";
}

export function getTopTopics(reviews: Review[], limit = 3): string[] {
  return topEntries(countBy(reviews, (review) => review.topic || "其他反馈"), limit).map(([topic]) => topic);
}

export function getTopIssueTopic(issues: Issue[]): string {
  return issues[0]?.topic ?? "暂无结构化问题";
}

export function formatNumber(value: number): string {
  return value.toLocaleString("zh-CN");
}

export function isNegativeReview(review: Review): boolean {
  return review.recommendationGroup === "不推荐" || review.sentimentText === "负向" || review.sentiment === "negative";
}

export function getDateRange(reviews: Review[]): string {
  const dates = reviews
    .map((review) => review.createdAt)
    .filter((date) => /^\d{4}-\d{2}-\d{2}/.test(date))
    .sort();

  return dates.length ? `${dates[0]} ~ ${dates[dates.length - 1]}` : "暂无可计算数据";
}

export function countBy<T, K>(items: T[], getKey: (item: T) => K): Map<K, number> {
  const counts = new Map<K, number>();
  items.forEach((item) => {
    const key = getKey(item);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  });
  return counts;
}

export function groupBy<T, K>(items: T[], getKey: (item: T) => K): Map<K, T[]> {
  const groups = new Map<K, T[]>();
  items.forEach((item) => {
    const key = getKey(item);
    const group = groups.get(key) ?? [];
    group.push(item);
    groups.set(key, group);
  });
  return groups;
}

export function topEntries<T>(counts: Map<T, number>, limit: number): Array<[T, number]> {
  return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]).slice(0, limit);
}

function quadrantName(quadrant: string): string {
  const names: Record<string, string> = {
    "early-risk": "早期流失风险",
    "deep-feedback": "深度反馈用户",
    "early-positive": "初期印象良好",
    "core-advocates": "核心口碑用户",
  };

  return names[quadrant] ?? "全部";
}
