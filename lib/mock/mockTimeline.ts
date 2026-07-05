import type { Issue } from "@/types/issue";
import type { ProjectEvent } from "@/types/workflow";

export function buildMockTimeline(issues: Issue[]): ProjectEvent[] {
  const primaryIssue = issues[0];
  const secondaryIssue = issues[1] ?? primaryIssue;

  return [
    {
      id: "timeline-launch",
      time: "Mock：T0",
      type: "游戏上线",
      relatedIssue: "全局样本基线",
      team: "项目管理",
      impactMetric: "评论样本开始积累",
      sourceType: "mock",
    },
    {
      id: "timeline-controversy",
      time: "Mock：T+2",
      type: "社区争议",
      relatedIssue: primaryIssue?.issue_id ?? "待生成 Issue",
      team: primaryIssue?.owner ?? "社区",
      impactMetric: "负向主题占比待验证",
      sourceType: "mock",
    },
    {
      id: "timeline-faq",
      time: "Mock：T+3",
      type: "FAQ 发布",
      relatedIssue: primaryIssue?.issue_id ?? "待生成 Issue",
      team: "社区",
      impactMetric: "重复咨询量未来接入",
      sourceType: "mock",
    },
    {
      id: "timeline-media",
      time: "Mock：T+4",
      type: "媒体报道",
      relatedIssue: secondaryIssue?.issue_id ?? "待生成 Issue",
      team: "发行",
      impactMetric: "媒体/KOL 讨论未来接入",
      sourceType: "mock",
    },
    {
      id: "timeline-patch",
      time: "Mock：T+7",
      type: "补丁发布",
      relatedIssue: primaryIssue?.issue_id ?? "待生成 Issue",
      team: primaryIssue?.owner ?? "技术",
      impactMetric: "版本节点未来接入",
      sourceType: "mock",
    },
    {
      id: "timeline-review",
      time: "Mock：T+10",
      type: "问题进入复盘",
      relatedIssue: primaryIssue?.issue_id ?? "待生成 Issue",
      team: "项目管理",
      impactMetric: "复盘记录流程演示",
      sourceType: "mock",
    },
    {
      id: "timeline-monitor",
      time: "Mock：T+14",
      type: "持续观察",
      relatedIssue: secondaryIssue?.issue_id ?? "待生成 Issue",
      team: "项目管理",
      impactMetric: "评论主题变化未来接入",
      sourceType: "mock",
    },
  ];
}
