import type { V4NavKey, V4PlayerSegmentId, V4Priority, V4Tone } from "@/types/v4";

export type PlayerSegmentMeta = {
  id: V4PlayerSegmentId;
  title: string;
  axisLabel: string;
  description: string;
  primaryRoute: V4NavKey;
  secondaryRoute: V4NavKey;
  priority: V4Priority;
  tone: V4Tone;
  className: string;
};

export const playerSegmentOrder: V4PlayerSegmentId[] = [
  "initial_positive",
  "core_advocate",
  "early_churn_risk",
  "deep_experience_issue",
];

export const playerSegmentMeta: Record<V4PlayerSegmentId, PlayerSegmentMeta> = {
  early_churn_risk: {
    id: "early_churn_risk",
    title: "早期流失风险",
    axisLabel: "低时长 + 负向",
    description: "低时长负向反馈，优先进入 Player Feedback 和 Issue Center。",
    primaryRoute: "feedback",
    secondaryRoute: "issues",
    priority: "high",
    tone: "red",
    className: "early-churn-risk",
  },
  deep_experience_issue: {
    id: "deep_experience_issue",
    title: "深度体验问题",
    axisLabel: "高时长 + 负向",
    description: "高时长负向反馈，进入深度体验复盘和 Issue Center。",
    primaryRoute: "feedback",
    secondaryRoute: "issues",
    priority: "high",
    tone: "amber",
    className: "deep-experience-issue",
  },
  initial_positive: {
    id: "initial_positive",
    title: "初始好感用户",
    axisLabel: "低时长 + 正向",
    description: "低时长正向反馈，适合进入 Player Feedback 和内容触达。",
    primaryRoute: "feedback",
    secondaryRoute: "content",
    priority: "medium",
    tone: "jade",
    className: "initial-positive",
  },
  core_advocate: {
    id: "core_advocate",
    title: "核心口碑用户",
    axisLabel: "高时长 + 正向",
    description: "高时长正向反馈，适合转化为内容资产和 KOL / UGC Brief。",
    primaryRoute: "feedback",
    secondaryRoute: "content",
    priority: "medium",
    tone: "purple",
    className: "core-advocate",
  },
};

export function getPlayerSegmentMeta(id: V4PlayerSegmentId): PlayerSegmentMeta {
  return playerSegmentMeta[id];
}