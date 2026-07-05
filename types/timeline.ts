import type { GameProjectId } from "@/types/project";

export type TimelineSourceType =
  | "Official"
  | "Platform"
  | "Public Reference"
  | "Media"
  | "Dataset Derived"
  | "Mock"
  | "Future Integration";

export type ProjectTimelineEvent = {
  id: string;
  projectId: GameProjectId;
  date: string;
  title: string;
  description: string;
  eventType:
    | "official"
    | "launch"
    | "platform"
    | "patch"
    | "media"
    | "community"
    | "kol"
    | "issue"
    | "brief"
    | "review"
    | "mock"
    | "future";
  sourceType: TimelineSourceType;
  sourceName?: string;
  sourceUrl?: string;
  sourceNote?: string;
  confidence: "high" | "medium" | "low" | "mock";
  relatedMetrics?: {
    reviewCount?: number;
    recommendRate?: number;
    negativeCount?: number;
    issueCount?: number;
    externalSignalCount?: number;
  };
  relatedWorkflow?: "issues" | "signals" | "publishing" | "owners" | "review" | "data";
  dataBoundaryNote: string;
};

export type ProjectTimelineCurvePoint = {
  projectId: GameProjectId;
  date: string;
  metric:
    | "review_count"
    | "recommend_rate"
    | "negative_reviews"
    | "high_priority_issues"
    | "mock_attention"
    | "mock_media_signal"
    | "mock_publishing_opportunity";
  value: number;
  sourceType: "Dataset Derived" | "Mock" | "Future Integration" | "Public Reference";
};

export type ProjectTimelineData = {
  events: ProjectTimelineEvent[];
  curvePoints: ProjectTimelineCurvePoint[];
};
