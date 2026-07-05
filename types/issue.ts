import type { Review, SourceType } from "@/types/dashboard";

export type IssueStatus =
  | "待验证"
  | "已分派"
  | "验证中"
  | "处理中"
  | "已回应"
  | "持续观察"
  | "已关闭"
  | "进入复盘";

export type IssueRisk = "低" | "中" | "高";
export type ImpactLevel = "低" | "中" | "高";
export type EvidenceStrength = "低" | "中" | "高";

export type TeamOwner =
  | "技术"
  | "策划"
  | "发行"
  | "社区"
  | "客服"
  | "运营"
  | "项目管理"
  | "商务 / 代理商协作";

export type IssueType =
  | "性能稳定性"
  | "首小时体验"
  | "战斗体验"
  | "地图 / 引导"
  | "剧情理解"
  | "社区舆情"
  | "配置 / 安装"
  | "退款 / 购买预期"
  | "传播机会"
  | "内容素材机会"
  | "其他待拆解";

export type RiskTag =
  | "口碑风险"
  | "体验风险"
  | "传播风险"
  | "理解成本"
  | "退款风险"
  | "传播机会"
  | "内容机会"
  | "待验证";

export type IssueStatusLog = {
  status: IssueStatus;
  time: string;
  note: string;
  sourceType: SourceType;
};

export type Issue = {
  id: string;
  issue_id: string;
  title: string;
  topic: string;
  type: IssueType;
  riskLevel: IssueRisk;
  impactLevel: ImpactLevel;
  evidenceStrength: EvidenceStrength;
  reviewCount: number;
  representativeReview: Review;
  reviews: Review[];
  impactedSegment: string;
  owner: TeamOwner;
  collaborators: TeamOwner[];
  suggestedAction: string;
  status: IssueStatus;
  dueDateMock: string;
  lastUpdatedMock: string;
  noteMock: string;
  needsEscalation: boolean;
  suitableForExternalResponse: boolean;
  entersVersionReview: boolean;
  riskTags: RiskTag[];
  externalResponseSuggestion: string;
  internalNoteMock: string;
  statusLogMock: IssueStatusLog[];
  sourceType: SourceType;
  workflowSourceType: SourceType;
};
