import type { Brief } from "@/types/brief";
import type { Issue, IssueType, RiskTag, TeamOwner } from "@/types/issue";
import type { ExternalSignal } from "@/types/project";
import type { RoleView, TeamTaskSummary } from "@/types/workflow";

type RoleWorkspaceConfig = {
  role: RoleView;
  focus: string;
  teams: TeamOwner[];
  issueTypes: IssueType[];
  riskTags: RiskTag[];
  briefKeywords: string[];
  signalTeams: TeamOwner[];
};

export const roleWorkspaces: RoleWorkspaceConfig[] = [
  {
    role: "全部视角",
    focus: "查看完整行动闭环：数据证据、Issue、责任团队、外部信号、Brief 与复盘。",
    teams: [],
    issueTypes: [],
    riskTags: [],
    briefKeywords: [],
    signalTeams: [],
  },
  {
    role: "发行负责人",
    focus: "优先处理传播风险、媒体/KOL 机会、对外回应口径和发行 Brief。",
    teams: ["发行", "社区", "商务 / 代理商协作"],
    issueTypes: ["社区舆情", "传播机会", "内容素材机会"],
    riskTags: ["传播风险", "口碑风险", "传播机会", "内容机会"],
    briefKeywords: ["Brief", "KOL", "UGC", "媒体", "内容"],
    signalTeams: ["发行", "商务 / 代理商协作", "社区"],
  },
  {
    role: "社区运营",
    focus: "优先沉淀 FAQ、攻略、玩家解释和社区回应建议。",
    teams: ["社区", "发行", "客服"],
    issueTypes: ["社区舆情", "剧情理解", "地图 / 引导", "首小时体验"],
    riskTags: ["口碑风险", "理解成本", "体验风险"],
    briefKeywords: ["FAQ", "攻略", "解释", "社区"],
    signalTeams: ["社区", "发行"],
  },
  {
    role: "项目管理",
    focus: "优先查看责任团队、状态、截止时间、阻塞项和版本复盘。",
    teams: ["项目管理", "技术", "策划", "发行", "社区", "客服", "商务 / 代理商协作"],
    issueTypes: [],
    riskTags: [],
    briefKeywords: ["复盘", "高优先级", "验证"],
    signalTeams: ["项目管理", "发行"],
  },
  {
    role: "策划",
    focus: "优先复核战斗、Boss、地图、引导、机制和深度体验问题。",
    teams: ["策划", "技术", "项目管理"],
    issueTypes: ["战斗体验", "地图 / 引导", "剧情理解", "首小时体验"],
    riskTags: ["体验风险", "理解成本", "口碑风险"],
    briefKeywords: ["攻略", "体验", "机制", "复盘"],
    signalTeams: ["策划", "社区"],
  },
  {
    role: "技术",
    focus: "优先定位性能、配置、崩溃、掉帧、安装和证据强度较高的问题。",
    teams: ["技术", "客服", "项目管理"],
    issueTypes: ["性能稳定性", "配置 / 安装"],
    riskTags: ["体验风险", "退款风险"],
    briefKeywords: ["配置", "安装", "性能", "验证"],
    signalTeams: ["技术", "客服"],
  },
  {
    role: "客服",
    focus: "优先处理安装、配置、退款、重复咨询和可复用 FAQ。",
    teams: ["客服", "技术", "发行", "社区"],
    issueTypes: ["配置 / 安装", "退款 / 购买预期", "首小时体验"],
    riskTags: ["退款风险", "体验风险", "理解成本"],
    briefKeywords: ["FAQ", "退款", "安装", "配置"],
    signalTeams: ["客服", "社区"],
  },
  {
    role: "商务 / 代理商",
    focus: "优先准备媒体 Brief、KOL、UGC、代理商同步材料和外部信号。",
    teams: ["商务 / 代理商协作", "发行", "社区"],
    issueTypes: ["传播机会", "内容素材机会", "社区舆情"],
    riskTags: ["传播机会", "内容机会", "传播风险", "口碑风险"],
    briefKeywords: ["Brief", "KOL", "UGC", "媒体", "代理商"],
    signalTeams: ["商务 / 代理商协作", "发行"],
  },
];

export function getRoleWorkspace(role: RoleView): RoleWorkspaceConfig {
  return roleWorkspaces.find((workspace) => workspace.role === role) ?? roleWorkspaces[0];
}

export function issueMatchesRole(issue: Issue, role: RoleView): boolean {
  const workspace = getRoleWorkspace(role);
  if (role === "全部视角") {
    return true;
  }

  return (
    workspace.teams.some((team) => issue.owner === team || issue.collaborators.includes(team)) ||
    workspace.issueTypes.includes(issue.type) ||
    issue.riskTags.some((riskTag) => workspace.riskTags.includes(riskTag))
  );
}

export function sortIssuesForRole(issues: Issue[], role: RoleView): Issue[] {
  if (role === "全部视角") {
    return issues;
  }

  return [...issues].sort((a, b) => getIssueRoleScore(b, role) - getIssueRoleScore(a, role));
}

export function filterBriefsForRole(briefs: Brief[], role: RoleView): Brief[] {
  const workspace = getRoleWorkspace(role);
  const signalBriefs = briefs.filter((brief) => brief.id.startsWith("signal-brief-"));

  if (role === "全部视角") {
    return briefs;
  }

  const filtered = briefs.filter((brief) => {
    const text = `${brief.type} ${brief.topic} ${brief.channel} ${brief.nextAction}`;
    return (
      brief.id.startsWith("signal-brief-") ||
      workspace.teams.includes(brief.owner) ||
      workspace.briefKeywords.some((keyword) => text.includes(keyword))
    );
  });

  return filtered.length ? filtered : [...signalBriefs, ...briefs.slice(0, 2)];
}

export function sortTeamsForRole(teams: TeamTaskSummary[], role: RoleView): TeamTaskSummary[] {
  const workspace = getRoleWorkspace(role);
  if (role === "全部视角") {
    return teams;
  }

  return [...teams].sort((a, b) => Number(workspace.teams.includes(b.team)) - Number(workspace.teams.includes(a.team)));
}

export function filterSignalsForRole(signals: ExternalSignal[], role: RoleView): ExternalSignal[] {
  const workspace = getRoleWorkspace(role);
  if (role === "全部视角") {
    return signals;
  }

  const filtered = signals.filter((signal) => workspace.signalTeams.includes(signal.related_team));
  return filtered.length ? filtered : signals;
}

function getIssueRoleScore(issue: Issue, role: RoleView): number {
  const workspace = getRoleWorkspace(role);
  return (
    (workspace.teams.includes(issue.owner) ? 4 : 0) +
    issue.collaborators.filter((team) => workspace.teams.includes(team)).length +
    (workspace.issueTypes.includes(issue.type) ? 3 : 0) +
    issue.riskTags.filter((riskTag) => workspace.riskTags.includes(riskTag)).length +
    (issue.impactLevel === "高" ? 1 : 0)
  );
}
