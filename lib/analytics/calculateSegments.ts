import type { Review } from "@/types/dashboard";
import { getTopTopics, isNegativeReview } from "@/lib/analytics/calculateThemes";

export type QuadrantSummary = {
  id: string;
  name: string;
  strategy: string;
  generatedOutput: string;
  count: number;
  topTopics: string[];
  representativeReview: string;
};

const thresholdHours = 10;

export function calculateQuadrantSummaries(reviews: Review[]): QuadrantSummary[] {
  return [
    buildQuadrant(
      "early-risk",
      "早期流失风险",
      "首小时体验排查",
      "首小时体验 Issue",
      reviews.filter((review) => review.playtimeHours < thresholdHours && isNegativeReview(review)),
    ),
    buildQuadrant(
      "deep-feedback",
      "深度反馈用户",
      "版本复盘与系统性问题验证",
      "深度体验 Issue",
      reviews.filter((review) => review.playtimeHours >= thresholdHours && isNegativeReview(review)),
    ),
    buildQuadrant(
      "early-positive",
      "初期印象良好",
      "推动继续体验和内容触达",
      "留存触达建议",
      reviews.filter((review) => review.playtimeHours < thresholdHours && !isNegativeReview(review)),
    ),
    buildQuadrant(
      "core-advocates",
      "核心口碑用户",
      "UGC、攻略、KOL、社区激励",
      "传播机会 Brief",
      reviews.filter((review) => review.playtimeHours >= thresholdHours && !isNegativeReview(review)),
    ),
  ];
}

function buildQuadrant(
  id: string,
  name: string,
  strategy: string,
  generatedOutput: string,
  quadrantReviews: Review[],
): QuadrantSummary {
  return {
    id,
    name,
    strategy,
    generatedOutput,
    count: quadrantReviews.length,
    topTopics: getTopTopics(quadrantReviews, 3),
    representativeReview: quadrantReviews[0]?.content ?? "当前筛选条件下暂无典型评论。",
  };
}
