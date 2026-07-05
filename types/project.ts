import type { SourceType } from "@/types/dashboard";
import type { TeamOwner } from "@/types/issue";

export type ProjectLifecycle = "launched" | "pre_release";

export type GameProjectId = "black-myth-wukong" | "black-myth-zhongkui";

export type GameProject = {
  id: GameProjectId;
  name: string;
  shortName: string;
  lifecycle: ProjectLifecycle;
  heroImage: string;
  availableData: string[];
  primaryKpis: string[];
  enabledModules: string[];
  disabledModules: string[];
  dataBoundaryNote: string;
};

export type ExternalSignalSourceType = "Mock" | "Future Integration" | "Public Reference";

export type ExternalSignal = {
  signal_id: string;
  title: string;
  source: string;
  published_at: string;
  signal_type:
    | "行业新闻"
    | "竞品动态"
    | "平台活动"
    | "媒体报道"
    | "KOL / 社区热点"
    | "政策 / 平台规则"
    | "黑神话 IP 讨论";
  related_project: GameProjectId;
  related_team: TeamOwner;
  risk_or_opportunity: "风险" | "机会" | "待观察";
  relevance: "低" | "中" | "高";
  suggested_action: string;
  data_source_type: ExternalSignalSourceType;
  sourceType: SourceType;
  link?: string;
};
