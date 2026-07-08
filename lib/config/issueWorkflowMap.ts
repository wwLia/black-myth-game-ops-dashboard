import type { V4Issue, V4NavKey, V4WorkflowRouteId } from "@/types/v4";

export type V4IssueWorkflowRule = {
  key: string;
  label: string;
  workflow: string;
  routeKey: V4NavKey;
  workflowId: V4WorkflowRouteId;
  reason: string;
  patterns: RegExp[];
};

export const issueWorkflowRules: V4IssueWorkflowRule[] = [
  {
    key: "performance",
    label: "性能优化 / 配置兼容",
    workflow: "版本时间线与复盘",
    routeKey: "release",
    workflowId: "build-release",
    reason: "只有性能、配置、崩溃、构建稳定、补丁验证和版本兼容问题进入版本时间线与复盘；其他玩家反馈默认留在问题与工单中心或玩家反馈链路。",
    patterns: [/性能/, /配置/, /安装/, /崩溃/, /卡顿/, /闪退/, /构建/, /补丁/, /版本稳定/, /稳定性/],
  },
  {
    key: "content",
    label: "剧情文化 / 内容机会 / 本地化",
    workflow: "商务与内容管理",
    routeKey: "content",
    workflowId: "content-management",
    reason: "剧情文化、本地化、内容素材、美术音乐和社区解释应进入 FAQ、Brief、KOL、UGC 与内容管理链路。",
    patterns: [/剧情/, /文化/, /本地化/, /翻译/, /内容/, /素材/, /美术/, /音乐/, /FAQ/, /Brief/, /KOL/, /UGC/, /解释/],
  },
  {
    key: "community-signal",
    label: "社区舆情 / 外部传播",
    workflow: "外部信号",
    routeKey: "signals",
    workflowId: "external-signals",
    reason: "社区舆情、传播风险和外部平台信号应进入外部信号雷达。",
    patterns: [/舆情/, /传播/, /社区/, /外部/, /媒体/, /平台/, /商店/],
  },
  {
    key: "action-ticket",
    label: "问题与工单",
    workflow: "问题与工单中心",
    routeKey: "issues",
    workflowId: "action-workbench",
    reason: "已经形成明确执行项的问题应进入问题与工单中心，以跟踪 Owner、状态、下一步和复盘。",
    patterns: [/工单/, /行动/, /任务/, /分派/, /执行/],
  },
  {
    key: "player-feedback",
    label: "玩家反馈 / 体验问题",
    workflow: "玩家反馈",
    routeKey: "feedback",
    workflowId: "player-feedback",
    reason: "玩家评论、首小时体验、战斗体验、购买预期和反馈证据应进入玩家反馈或问题证据链。",
    patterns: [/玩家/, /反馈/, /战斗/, /首小时/, /地图/, /引导/, /价格/, /购买/, /退款/, /体验/],
  },
  {
    key: "report-review",
    label: "管理层摘要复盘",
    workflow: "管理层摘要",
    routeKey: "report",
    workflowId: "report-center",
    reason: "复盘、管理层摘要和报告输出应进入管理层摘要。",
    patterns: [/报告/, /复盘/, /摘要/, /边界/],
  },
];

const defaultRule: V4IssueWorkflowRule = {
  key: "issue-center",
  label: "问题与工单中心",
  workflow: "问题与工单中心",
  routeKey: "issues",
  workflowId: "issue-center",
  reason: "未命中特定工作流时，保留在问题与工单中心继续拆解证据和责任，不默认进入版本时间线与复盘。",
  patterns: [],
};

export function resolveIssueWorkflow(issue: Pick<V4Issue, "type" | "title" | "evidence" | "action" | "detail" | "relatedWorkflow">): V4IssueWorkflowRule {
  const haystack = [issue.type, issue.title, issue.evidence, issue.action, issue.detail].filter(Boolean).join(" ");
  const explicitRule = issueWorkflowRules.find((rule) => rule.routeKey === issue.relatedWorkflow);
  const matchedRule = issueWorkflowRules.find((rule) => rule.patterns.some((pattern) => pattern.test(haystack)));

  if (explicitRule && explicitRule.routeKey !== "release") return explicitRule;
  if (explicitRule?.routeKey === "release" && isReleaseWorkflowText(haystack)) return explicitRule;
  if (matchedRule?.routeKey === "release" && !isReleaseWorkflowText(haystack)) return explicitRule ?? defaultRule;

  return matchedRule ?? explicitRule ?? defaultRule;
}

function isReleaseWorkflowText(value: string): boolean {
  return /性能|配置|安装|崩溃|闪退|卡顿|构建|补丁|版本稳定|稳定性|帧率|兼容|performance|config|install|crash|build|patch|release/i.test(value);
}

export function isIssueWorkflowDisabled(routeKey: V4NavKey, disabledModules: Record<string, string>): string | undefined {
  if (routeKey === "feedback") return disabledModules.feedback;
  return undefined;
}
