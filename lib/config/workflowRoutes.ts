import type { V4NavKey, V4WorkflowRouteId } from "@/types/v4";

export const workflowRoutes: Record<V4WorkflowRouteId, V4NavKey> = {
  dashboard: "dashboard",
  "project-overview": "project",
  "data-analytics": "analytics",
  "player-feedback": "feedback",
  "issue-center": "issues",
  "action-workbench": "issues",
  "build-release": "release",
  "external-signals": "signals",
  "content-management": "content",
  "team-owners": "owners",
  "report-center": "report",
  settings: "settings",
};

export const navKeyWorkflowIds: Record<V4NavKey, V4WorkflowRouteId> = {
  dashboard: "dashboard",
  project: "project-overview",
  analytics: "data-analytics",
  feedback: "player-feedback",
  issues: "issue-center",
  actions: "action-workbench",
  release: "build-release",
  signals: "external-signals",
  content: "content-management",
  owners: "team-owners",
  report: "report-center",
  settings: "settings",
};

export const workflowLabels: Record<V4WorkflowRouteId, string> = {
  dashboard: "总览 Dashboard",
  "project-overview": "项目概览 Project Overview",
  "data-analytics": "数据分析 Data Analytics",
  "player-feedback": "玩家反馈 Player Feedback",
  "issue-center": "问题与工单中心 Issue & Ticket Hub",
  "action-workbench": "问题与工单中心 Issue & Ticket Hub",
  "build-release": "版本时间线与复盘 Timeline & Review",
  "external-signals": "外部信号 External Signals",
  "content-management": "商务与内容管理 Business & Content",
  "team-owners": "团队责任与复盘 Team & Review",
  "report-center": "管理层摘要 Executive Summary",
  settings: "数据资产与方法说明 Data Assets & Method",
};

export function routeForWorkflow(workflowId: V4WorkflowRouteId): V4NavKey {
  return workflowRoutes[workflowId];
}

export function workflowIdForRoute(routeKey: V4NavKey): V4WorkflowRouteId {
  return navKeyWorkflowIds[routeKey];
}

export function isBuildReleaseWorkflow(workflowId: V4WorkflowRouteId): boolean {
  return workflowId === "build-release";
}
export type WorkflowId = "overview" | "issues" | "owners" | "signals" | "publishing" | "review" | "data";

export type WorkflowRoute = {
  id: WorkflowId;
  path: string;
  title: string;
  shortTitle: string;
  description: string;
};

export const workflowRouteById: Record<WorkflowId, WorkflowRoute> = {
  overview: {
    id: "overview",
    path: "/workflow/overview",
    title: "总控概览",
    shortTitle: "Overview",
    description: "项目态势、关键 KPI、Issue、Owner、信号和数据边界总览。",
  },
  issues: {
    id: "issues",
    path: "/workflow/issues",
    title: "问题中心",
    shortTitle: "Issues",
    description: "玩家反馈、问题诊断、优先级、负责人和行动建议。",
  },
  owners: {
    id: "owners",
    path: "/workflow/owners",
    title: "团队责任",
    shortTitle: "Owners",
    description: "团队负责人角色、任务分派、协作状态和责任视图。",
  },
  signals: {
    id: "signals",
    path: "/workflow/signals",
    title: "外部信号",
    shortTitle: "Signals",
    description: "外部环境扫描、社区/媒体/平台信号和关联动作。",
  },
  publishing: {
    id: "publishing",
    path: "/workflow/publishing",
    title: "发行与内容",
    shortTitle: "Publishing",
    description: "FAQ、Brief、KOL、UGC、媒体口径和社区内容输出。",
  },
  review: {
    id: "review",
    path: "/workflow/review",
    title: "复盘中心",
    shortTitle: "Review",
    description: "项目时间线、版本复盘、行动结果和报告沉淀。",
  },
  data: {
    id: "data",
    path: "/workflow/data",
    title: "数据资产",
    shortTitle: "Data",
    description: "数据目录、数据质量、方法边界和未来接入说明。",
  },
};

export const commandHubWorkflowRoutes = Object.values(workflowRouteById);

function normalizeLegacyWorkflow(workflow: WorkflowId | undefined): WorkflowId {
  return workflow && workflow in workflowRouteById ? workflow : "overview";
}

export function buildWorkflowHref(workflow: WorkflowId | undefined, projectId: string, role: string, focus?: string): string {
  const workflowId = normalizeLegacyWorkflow(workflow);
  const query = new URLSearchParams({ project: projectId, role });
  if (focus) query.set("focus", focus);
  return `${workflowRouteById[workflowId].path}?${query.toString()}`;
}

export function getDefaultWorkflowForRole(role: string): WorkflowId {
  if (/发行|商务|社区/.test(role)) return "publishing";
  if (/技术|策划|客服/.test(role)) return "issues";
  if (/项目管理/.test(role)) return "review";
  return "overview";
}

export function getWorkflowPriorityForRole(role: string): WorkflowId[] {
  if (/发行|商务/.test(role)) return ["publishing", "signals", "review"];
  if (/社区/.test(role)) return ["signals", "publishing", "issues"];
  if (/技术/.test(role)) return ["issues", "data", "review"];
  if (/策划/.test(role)) return ["issues", "review", "publishing"];
  if (/客服/.test(role)) return ["issues", "owners", "publishing"];
  if (/项目管理/.test(role)) return ["review", "owners", "issues"];
  return ["overview", "issues", "signals"];
}
