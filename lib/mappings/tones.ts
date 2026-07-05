import type { SourceType } from "@/types/dashboard";
import type { IssueStatus, IssueType, RiskTag, TeamOwner } from "@/types/issue";

export const sourceTypeLabel: Record<SourceType, string> = {
  real: "真实样本",
  derived: "分析推导",
  mock: "Mock 演示",
  future: "未来可接入",
};

export type SemanticTone =
  | "cyan"
  | "green"
  | "amber"
  | "rose"
  | "purple"
  | "slate"
  | "blue"
  | "red"
  | "fuchsia"
  | "indigo";

export const semanticToneClassName: Record<SemanticTone, string> = {
  cyan: "ops-tag-cyan",
  green: "ops-tag-green",
  amber: "ops-tag-amber",
  rose: "ops-tag-rose",
  purple: "ops-tag-purple",
  slate: "ops-tag-slate",
  blue: "ops-tag-blue",
  red: "ops-tag-red",
  fuchsia: "ops-tag-fuchsia",
  indigo: "ops-tag-indigo",
};

export function getSemanticToneClassName(tone: SemanticTone): string {
  return semanticToneClassName[tone];
}

export function getIssueTypeTone(issueType: IssueType | string): SemanticTone {
  if (issueType === "性能稳定性") {
    return "cyan";
  }

  if (issueType === "首小时体验" || issueType === "退款 / 购买预期") {
    return "rose";
  }

  if (issueType === "战斗体验" || issueType === "剧情理解") {
    return "purple";
  }

  if (issueType === "地图 / 引导") {
    return "amber";
  }

  if (issueType === "社区舆情") {
    return "fuchsia";
  }

  if (issueType === "配置 / 安装") {
    return "blue";
  }

  if (issueType === "传播机会" || issueType === "内容素材机会") {
    return "green";
  }

  return "slate";
}

export function getRiskTone(risk: RiskTag | string): SemanticTone {
  if (risk === "退款风险") {
    return "red";
  }

  if (risk === "口碑风险") {
    return "rose";
  }

  if (risk === "体验风险") {
    return "amber";
  }

  if (risk === "传播风险") {
    return "purple";
  }

  if (risk === "理解成本" || risk === "配置风险") {
    return "cyan";
  }

  if (risk === "传播机会" || risk === "内容机会") {
    return "green";
  }

  return "slate";
}

export function getPriorityTone(priority: string): SemanticTone {
  if (priority.includes("高")) {
    return "amber";
  }

  if (priority.includes("中")) {
    return "cyan";
  }

  return "slate";
}

export function getImpactTone(impact: string): SemanticTone {
  if (impact.includes("高")) {
    return "rose";
  }

  if (impact.includes("中")) {
    return "amber";
  }

  return "cyan";
}

export function getEvidenceTone(evidence: string): SemanticTone {
  if (evidence.includes("高")) {
    return "green";
  }

  if (evidence.includes("中")) {
    return "amber";
  }

  return "slate";
}

export function getTeamTone(team: TeamOwner | string): SemanticTone {
  if (team === "技术") {
    return "cyan";
  }

  if (team === "策划") {
    return "purple";
  }

  if (team === "发行") {
    return "fuchsia";
  }

  if (team === "社区") {
    return "green";
  }

  if (team === "客服") {
    return "blue";
  }

  if (team === "运营") {
    return "amber";
  }

  if (team === "项目管理") {
    return "indigo";
  }

  if (team === "商务 / 代理商协作" || team === "商务 / 代理商") {
    return "fuchsia";
  }

  return "slate";
}

export function getActionTone(action: string): SemanticTone {
  if (/修复|崩溃|退款/.test(action)) {
    return "rose";
  }

  if (/复核|FAQ|公告/.test(action)) {
    return "amber";
  }

  if (/验证|分派/.test(action)) {
    return "cyan";
  }

  if (/解释|说明/.test(action)) {
    return "purple";
  }

  if (/攻略|UGC/.test(action)) {
    return "green";
  }

  if (/Brief|KOL|媒体/.test(action)) {
    return "fuchsia";
  }

  if (/复盘/.test(action)) {
    return "purple";
  }

  return "slate";
}

export function getStatusTone(status: IssueStatus | string): SemanticTone {
  if (status === "待验证") {
    return "slate";
  }

  if (status === "已分派" || status === "进入复盘") {
    return "purple";
  }

  if (status === "验证中" || status === "持续观察") {
    return "cyan";
  }

  if (status === "处理中") {
    return "amber";
  }

  if (status === "已回应" || status === "已关闭") {
    return "green";
  }

  return "slate";
}

export function getSentimentTone(sentiment: string): SemanticTone {
  if (sentiment.includes("正") || sentiment.includes("推荐")) {
    return "green";
  }

  if (sentiment.includes("负") || sentiment.includes("不推荐")) {
    return "rose";
  }

  return "slate";
}

export function getDataSourceTone(sourceType: SourceType): SemanticTone {
  if (sourceType === "real") {
    return "green";
  }

  if (sourceType === "derived") {
    return "purple";
  }

  if (sourceType === "mock") {
    return "amber";
  }

  return "blue";
}

export function getCategoryTone(category: string): SemanticTone {
  if (/风险|负面|流失|高优先级/.test(category)) {
    return "rose";
  }

  if (/机会|口碑|正向|传播/.test(category)) {
    return "green";
  }

  if (/待验证|观察|体验阶段/.test(category)) {
    return "amber";
  }

  return "cyan";
}

export function getSourceTypeClassName(sourceType: SourceType): string {
  return getSemanticToneClassName(getDataSourceTone(sourceType));
}
