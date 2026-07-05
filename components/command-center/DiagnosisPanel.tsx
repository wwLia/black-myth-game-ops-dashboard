"use client";

import type { ReactNode } from "react";
import { DataSourceBadge } from "@/components/DataSourceBadge";
import { FilterBar } from "@/components/FilterBar";
import { PlaytimeDistributionChart } from "@/components/PlaytimeDistributionChart";
import { TopicDistributionChart } from "@/components/TopicDistributionChart";
import { SectionCard } from "@/components/shared/SectionCard";
import type { DashboardFilters, PlaytimeDistributionSegment, Review, TopicDistributionPoint } from "@/types/dashboard";

type DiagnosisPanelProps = {
  filters: DashboardFilters;
  options: {
    recommendations: string[];
    sentiments: string[];
    topics: string[];
    userSegments: string[];
    urgencies: string[];
    dateRanges: string[];
  };
  reviews: Review[];
  playtimeDistribution: PlaytimeDistributionSegment[];
  topicDistribution: TopicDistributionPoint[];
  onFiltersChange: (filters: DashboardFilters) => void;
  onResetFilters: () => void;
  onTopicClick: (topic: string) => void;
  onSegmentClick: (segment: string) => void;
};

export function DiagnosisPanel({
  filters,
  options,
  reviews,
  playtimeDistribution,
  topicDistribution,
  onFiltersChange,
  onResetFilters,
  onTopicClick,
  onSegmentClick,
}: DiagnosisPanelProps) {
  return (
    <SectionCard
      title="问题诊断"
      subtitle="图表作为问题诊断证据，不作为页面核心；点击主题或时长分层会联动筛选和行动中心。"
      sourceType="real"
    >
      <FilterBar
        filters={filters}
        interviewMode={false}
        options={options}
        onFiltersChange={onFiltersChange}
        onResetFilters={onResetFilters}
        onInterviewModeChange={() => undefined}
      />

      <div className="mt-5 grid gap-5 xl:grid-cols-[0.95fr_1.05fr]">
        <ChartEvidence
          title="游戏时长分层"
          question="不同体验阶段的问题是否集中？"
          effect="点击柱体后按用户分层过滤 Issue Center。"
          dataType="real"
        >
          <PlaytimeDistributionChart data={playtimeDistribution} activeSegment={filters.user_segment} onSegmentClick={onSegmentClick} />
        </ChartEvidence>
        <ChartEvidence
          title="主题分布"
          question="当前主要问题或机会集中在哪些主题？"
          effect="点击柱体后按主题过滤 Issue Center。"
          dataType="real"
        >
          <TopicDistributionChart data={topicDistribution} activeTopic={filters.topic} onTopicClick={onTopicClick} />
        </ChartEvidence>
      </div>

      <SentimentDistribution reviews={reviews} />
    </SectionCard>
  );
}

function ChartEvidence({
  title,
  question,
  effect,
  dataType,
  children,
}: {
  title: string;
  question: string;
  effect: string;
  dataType: "real" | "derived";
  children: ReactNode;
}) {
  return (
    <article className="space-y-3">
      <div className="ops-card-muted rounded-lg p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-white">{title}</h3>
          <DataSourceBadge sourceType={dataType} />
        </div>
        <p className="mt-2 text-xs leading-5 text-slate-400">{`回答：${question}`}</p>
        <p className="mt-1 text-xs leading-5 text-cyan-100">{`交互：${effect}`}</p>
      </div>
      {children}
    </article>
  );
}

function SentimentDistribution({ reviews }: { reviews: Review[] }) {
  const total = reviews.length || 1;
  const sentiments = [
    { label: "正向", count: reviews.filter((review) => review.sentimentText === "正向" || review.recommendationGroup === "推荐").length, className: "ops-tone-positive", bar: "bg-emerald-400" },
    { label: "中性", count: reviews.filter((review) => review.sentimentText === "中性").length, className: "ops-tone-neutral", bar: "bg-slate-400" },
    { label: "负向", count: reviews.filter((review) => review.sentimentText === "负向" || review.recommendationGroup === "不推荐").length, className: "ops-tone-negative", bar: "bg-rose-400" },
  ];

  return (
    <div className="ops-card-muted mt-5 rounded-lg p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-white">情绪分布</h3>
        <DataSourceBadge sourceType="derived" />
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-3">
        {sentiments.map((sentiment) => (
          <div key={sentiment.label} className={`ops-card rounded-lg p-3 ${sentiment.className}`}>
            <p className="text-xs text-slate-400">{sentiment.label}</p>
            <p className="mt-1 text-2xl font-semibold text-white">{sentiment.count.toLocaleString("zh-CN")}</p>
            <div className="mt-2 h-2 overflow-hidden rounded bg-slate-800">
              <div className={`h-full ${sentiment.bar}`} style={{ width: `${(sentiment.count / total) * 100}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
