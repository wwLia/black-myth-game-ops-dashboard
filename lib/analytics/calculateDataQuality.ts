import type { Review } from "@/types/dashboard";
import type { DataQualitySummary } from "@/types/workflow";

const emptyReviewText = "该用户未填写文本评论";

export function calculateDataQuality(filteredReviews: Review[], allReviews: Review[]): DataQualitySummary {
  const validTextReviews = filteredReviews.filter(hasUsefulText).length;
  const emptyReviewCount = Math.max(0, filteredReviews.length - validTextReviews);
  const analyzableTextRatio = filteredReviews.length ? validTextReviews / filteredReviews.length : 0;
  const duplicateUserRatio = calculateDuplicateAuthorRatio(filteredReviews);
  const warnings: string[] = [];

  if (filteredReviews.length < 20) {
    warnings.push("样本量少于 20，建议仅作方向性观察。");
  }

  if (filteredReviews.length > 0 && analyzableTextRatio < 0.6) {
    warnings.push("有效文本比例较低，主题和情绪结论不稳定。");
  }

  warnings.push("情绪、主题、优先级和风险为规则推导，需要人工复核。");

  const ruleConfidence =
    filteredReviews.length >= 50 && analyzableTextRatio >= 0.75
      ? "高"
      : filteredReviews.length >= 20 && analyzableTextRatio >= 0.55
        ? "中"
        : "低";

  return {
    filteredSampleSize: filteredReviews.length,
    validTextReviews,
    emptyReviewCount,
    analyzableTextRatio,
    duplicateUserRatio,
    ruleConfidence,
    suitability:
      filteredReviews.length >= 20 && analyzableTextRatio >= 0.55
        ? `可用于样本内方向性判断；当前筛选占全量样本 ${allReviews.length ? ((filteredReviews.length / allReviews.length) * 100).toFixed(1) : "0.0"}%。`
        : "当前筛选条件下证据不足，建议仅作参考。",
    warnings,
    sourceType: "derived",
  };
}

function hasUsefulText(review: Review): boolean {
  const content = review.content.trim();
  return content.length > 0 && content !== emptyReviewText;
}

function calculateDuplicateAuthorRatio(reviews: Review[]): number | null {
  const authors = reviews.map((review) => review.author).filter(Boolean);

  if (!authors.length) {
    return null;
  }

  const uniqueAuthors = new Set(authors);
  return (authors.length - uniqueAuthors.size) / authors.length;
}
