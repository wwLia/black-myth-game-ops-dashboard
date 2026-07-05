import type { GameProjectId } from "@/types/project";
import type { RoleView } from "@/types/workflow";

export type WorkflowId =
  | "overview"
  | "issues"
  | "owners"
  | "signals"
  | "publishing"
  | "review"
  | "data";

export type WorkflowRoute = {
  id: WorkflowId;
  title: string;
  shortTitle: string;
  path: string;
  description: string;
  cta: string;
};

export const workflowRoutes: WorkflowRoute[] = [
  {
    id: "overview",
    title: "项目概览工作流 / Project Overview",
    shortTitle: "项目态势",
    path: "/workflow/overview",
    description: "查看完整 KPI、数据质量、样本边界与项目生命周期说明。",
    cta: "进入项目概览",
  },
  {
    id: "issues",
    title: "问题与行动工作流 / Issues & Actions",
    shortTitle: "问题与行动",
    path: "/workflow/issues",
    description: "处理行动工单、问题详情、状态筛选、四象限和诊断图表。",
    cta: "进入工单工作流",
  },
  {
    id: "owners",
    title: "团队责任工作流 / Owners & Workflow",
    shortTitle: "团队责任",
    path: "/workflow/owners",
    description: "查看团队责任、阻塞项、状态分布和协作建议。",
    cta: "进入责任工作流",
  },
  {
    id: "signals",
    title: "外部信号工作流 / External Signals",
    shortTitle: "外部信号",
    path: "/workflow/signals",
    description: "聚合行业新闻、竞品动态、平台活动、KOL 与社区热点。",
    cta: "进入信号工作流",
  },
  {
    id: "publishing",
    title: "发行与内容工作流 / Publishing & Brief",
    shortTitle: "发行与内容",
    path: "/workflow/publishing",
    description: "沉淀 Brief、FAQ、KOL 选题、UGC 建议和传播机会。",
    cta: "进入发行工作流",
  },
  {
    id: "review",
    title: "时间线与复盘工作流 / Timeline & Review",
    shortTitle: "时间线复盘",
    path: "/workflow/review",
    description: "通过 Project Timeline、复盘输出和关闭状态追踪版本沉淀。",
    cta: "进入复盘工作流",
  },
  {
    id: "data",
    title: "数据资产工作流 / Data Assets",
    shortTitle: "数据资产",
    path: "/workflow/data",
    description: "审计数据目录、数据质量、未来接入和标签语义色边界。",
    cta: "进入数据资产",
  },
];

export const workflowRouteById = Object.fromEntries(
  workflowRoutes.map((route) => [route.id, route]),
) as Record<WorkflowId, WorkflowRoute>;

export function buildWorkflowHref(
  workflow: WorkflowId,
  projectId: GameProjectId,
  role: RoleView,
  focus?: string,
) {
  const route = workflowRouteById[workflow];
  const params = new URLSearchParams({
    project: projectId,
    role,
  });

  if (focus) {
    params.set("focus", focus);
  }

  return `${route.path}?${params.toString()}`;
}

export function getDefaultWorkflowForRole(role: RoleView): WorkflowId {
  if (role === "技术" || role === "策划" || role === "客服") {
    return "issues";
  }

  if (role === "项目管理") {
    return "owners";
  }

  if (role === "发行负责人" || role === "商务 / 代理商") {
    return "publishing";
  }

  if (role === "社区运营") {
    return "signals";
  }

  return "overview";
}

export function getWorkflowPriorityForRole(role: RoleView): WorkflowId[] {
  if (role === "技术") {
    return ["issues", "owners", "overview", "review", "data", "signals", "publishing"];
  }

  if (role === "策划") {
    return ["issues", "review", "overview", "owners", "publishing", "signals", "data"];
  }

  if (role === "社区运营") {
    return ["issues", "publishing", "signals", "review", "owners", "overview", "data"];
  }

  if (role === "发行负责人") {
    return ["signals", "publishing", "issues", "overview", "review", "owners", "data"];
  }

  if (role === "项目管理") {
    return ["owners", "review", "issues", "overview", "signals", "publishing", "data"];
  }

  if (role === "客服") {
    return ["issues", "owners", "publishing", "overview", "review", "signals", "data"];
  }

  if (role === "商务 / 代理商") {
    return ["publishing", "signals", "overview", "issues", "review", "owners", "data"];
  }

  return ["overview", "issues", "owners", "signals", "publishing", "review", "data"];
}
