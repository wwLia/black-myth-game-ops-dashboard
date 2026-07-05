import type { IssueStatus } from "@/types/issue";

export const issueStatuses: IssueStatus[] = [
  "待验证",
  "已分派",
  "验证中",
  "处理中",
  "已回应",
  "持续观察",
  "已关闭",
  "进入复盘",
];

export function getStatusClassName(status: IssueStatus): string {
  if (status === "待验证") {
    return "ops-tone-neutral";
  }

  if (status === "已分派" || status === "验证中" || status === "处理中") {
    return "ops-tone-warning";
  }

  if (status === "已回应" || status === "已关闭") {
    return "ops-tone-positive";
  }

  if (status === "持续观察") {
    return "ops-tone-cyan";
  }

  if (status === "进入复盘") {
    return "ops-tone-purple";
  }

  return "ops-tone-neutral";
}
