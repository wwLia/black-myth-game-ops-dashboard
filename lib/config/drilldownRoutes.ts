import type { V4NavKey, V4ProjectConfig, V4QuadrantId, V4ReportItem } from "@/types/v4";

export const kpiDrilldownRoutes: Record<string, V4NavKey> = {
  sample: "analytics",
  sentiment: "feedback",
  negative: "issues",
  issues: "issues",
  signals: "signals",
  health: "release",
  momentum: "analytics",
  progress: "release",
  content: "content",
};

export const quadrantDrilldownRoutes: Record<V4QuadrantId, { primary: V4NavKey; secondary: V4NavKey; filter: string; query: string; description: string }> = {
  early_churn_risk: {
    primary: "feedback",
    secondary: "issues",
    filter: "低时长 + 负向",
    query: "segment=early_churn_risk",
    description: "进入玩家反馈筛选低时长负向样本，并在问题与工单中心查看早期流失风险。",
  },
  deep_experience_issue: {
    primary: "feedback",
    secondary: "issues",
    filter: "高时长 + 负向",
    query: "segment=deep_experience_issue",
    description: "进入玩家反馈筛选高时长负向样本，并在问题与工单中心查看深度体验问题。",
  },
  initial_positive: {
    primary: "feedback",
    secondary: "content",
    filter: "低时长 + 正向",
    query: "segment=initial_positive",
    description: "进入玩家反馈筛选初始好感用户，并转入商务与内容管理沉淀 FAQ / 攻略。",
  },
  core_advocate: {
    primary: "feedback",
    secondary: "content",
    filter: "高时长 + 正向",
    query: "segment=core_advocate",
    description: "进入玩家反馈筛选核心口碑用户，并转入商务与内容管理生成 KOL / UGC / Brief。",
  },
  future: {
    primary: "settings",
    secondary: "settings",
    filter: "未来接入",
    query: "segment=future",
    description: "当前项目未接入真实玩家反馈，保持禁用说明。",
  },
};

export const reportDrilldownRoutes: Record<V4ReportItem["kind"], V4NavKey> = {
  change: "analytics",
  risk: "issues",
  opportunity: "content",
  action: "issues",
  review: "release",
  boundary: "settings",
};

export function resolveKpiRoute(key: string, project: V4ProjectConfig): V4NavKey {
  if (project.id === "zhongkui" && key === "sentiment") return "analytics";
  return kpiDrilldownRoutes[key] ?? "dashboard";
}

export function resolveReportRoute(kind: V4ReportItem["kind"]): V4NavKey {
  return reportDrilldownRoutes[kind] ?? "report";
}

export function resolveQuadrantRoute(id: V4QuadrantId, project: V4ProjectConfig): V4NavKey {
  if (project.disabledModules.feedback && id !== "future") return "settings";
  return quadrantDrilldownRoutes[id]?.primary ?? "analytics";
}
