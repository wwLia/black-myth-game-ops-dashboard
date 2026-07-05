import type { Review, DashboardFilters, SourceType } from "@/types/dashboard";

export type { Review, DashboardFilters, SourceType };

export type ReviewInsight = {
  id: string;
  title: string;
  fact: string;
  judgment: string;
  sourceType: SourceType;
};
