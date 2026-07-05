import type { SourceType } from "@/types/dashboard";
import type { TeamOwner } from "@/types/issue";

export type BriefType =
  | "社区 FAQ 草案"
  | "攻略选题建议"
  | "KOL 视频选题建议"
  | "媒体 Brief 摘要"
  | "UGC 活动建议"
  | "高优先级反馈单";

export type Brief = {
  id: string;
  type: BriefType;
  topic: string;
  evidence: string;
  targetAudience: string;
  channel: string;
  contentFormat: string;
  representativeReview: string;
  riskNote: string;
  owner: TeamOwner;
  nextAction: string;
  sourceType: SourceType;
};
