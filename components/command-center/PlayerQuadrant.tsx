"use client";

import { PlaytimeSentimentScatter } from "@/components/PlaytimeSentimentScatter";
import { SemanticTag } from "@/components/shared/SemanticTag";
import { SectionCard } from "@/components/shared/SectionCard";
import { calculateQuadrantSummaries } from "@/lib/analytics/calculateSegments";
import type { Review } from "@/types/dashboard";

type PlayerQuadrantProps = {
  reviews: Review[];
  selectedReviewId?: string;
  activeQuadrant: string;
  onQuadrantSelect: (quadrant: string) => void;
  onReviewClick: (reviewId: string) => void;
};

export function PlayerQuadrant({ reviews, selectedReviewId, activeQuadrant, onQuadrantSelect, onReviewClick }: PlayerQuadrantProps) {
  const summaries = calculateQuadrantSummaries(reviews);

  return (
    <SectionCard
      title="玩家策略四象限"
      subtitle="点击象限会过滤相关评论和 Issue；低时长负向、高时长负向、低时长正向、高时长正向分别对应不同运营策略。"
      sourceType="derived"
    >
      <div className="mb-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        {summaries.map((summary) => (
          <button
            key={summary.id}
            type="button"
            onClick={() => onQuadrantSelect(activeQuadrant === summary.id ? "全部" : summary.id)}
            className="ops-focus-ring ops-card-muted rounded-lg p-3 text-left transition hover:border-cyan-300/45"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-white">{summary.name}</h3>
              <SemanticTag kind="category" value={summary.name}>{`${summary.count} 条`}</SemanticTag>
            </div>
            <p className="mt-2 text-xs text-slate-400">{`策略：${summary.strategy}`}</p>
            <div className="mt-2">
              <SemanticTag kind="action" value={summary.generatedOutput}>{`可生成：${summary.generatedOutput}`}</SemanticTag>
            </div>
            <p className="mt-2 line-clamp-2 text-xs leading-5 text-slate-400">{`Top 主题：${summary.topTopics.join(" / ") || "暂无可计算数据"}`}</p>
          </button>
        ))}
      </div>
      <PlaytimeSentimentScatter
        reviews={reviews}
        selectedReviewId={selectedReviewId}
        activeQuadrant={activeQuadrant}
        onQuadrantSelect={onQuadrantSelect}
        onReviewClick={onReviewClick}
      />
    </SectionCard>
  );
}
