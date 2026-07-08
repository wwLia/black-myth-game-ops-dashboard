import type { V4IssueStatus, V4Priority, V4Severity, V4Sentiment, V4SourceType, V4TagDefinition, V4TagType, V4Tone } from "@/types/v4";

export const v4TagTypeLabels: Record<V4TagType, string> = {
  source: "数据来源",
  category: "主题 / 问题类别",
  priority: "优先级",
  severity: "影响程度",
  status: "状态",
  workflow: "工作流",
  ownerRole: "负责人角色",
  sentiment: "情绪",
  availability: "可用性",
  projectStage: "项目阶段",
};

const tag = (type: V4TagType, key: string, label: string, tone: V4Tone, description: string): V4TagDefinition => ({ type, key, label, tone, description });

export const v4SourceTags: Record<V4SourceType, V4TagDefinition> = {
  real: tag("source", "real", "真实样本", "jade", "公开 Steam 评论样本及直接统计。"),
  derived: tag("source", "derived", "分析推导", "purple", "由评论、主题、规则或风险模型推导，需人工复核。"),
  mock: tag("source", "mock", "Mock演示", "amber", "用于演示内部流程、状态和未来系统接入。"),
  future: tag("source", "future", "未来接入", "cyan", "需要接入 Steamworks、项目管理、工单、媒体或内部数据系统。"),
  public: tag("source", "public", "公开参考", "slate", "公开网页、平台信息或外部环境参考。"),
};

export const v4PriorityTags: Record<V4Priority, V4TagDefinition> = {
  high: tag("priority", "high", "高优先级", "red", "需要优先复核或分派。"),
  medium: tag("priority", "medium", "中优先级", "amber", "需要进入常规队列复核。"),
  low: tag("priority", "low", "低优先级", "slate", "保持观察或进入复盘。"),
};

export const v4SeverityTags: Record<V4Severity, V4TagDefinition> = {
  high: tag("severity", "high", "高影响", "red", "可能影响核心体验、口碑或发布节奏。"),
  medium: tag("severity", "medium", "中影响", "amber", "需要验证影响范围和优先级。"),
  low: tag("severity", "low", "低影响", "slate", "影响较低，适合持续观察。"),
};

export const v4StatusTags: Record<V4IssueStatus, V4TagDefinition> = {
  pending: tag("status", "pending", "待验证", "slate", "需要确认证据和处理口径。"),
  assigned: tag("status", "assigned", "已分派", "purple", "已有负责人角色接手。"),
  validating: tag("status", "validating", "验证中", "cyan", "正在复核证据和影响范围。"),
  processing: tag("status", "processing", "处理中", "amber", "行动项正在执行。"),
  responded: tag("status", "responded", "已回应", "jade", "已经产生对外或内部回应。"),
  watching: tag("status", "watching", "持续观察", "cyan", "继续观察趋势变化。"),
  closed: tag("status", "closed", "已关闭", "jade", "行动完成并关闭。"),
  review: tag("status", "review", "待复盘", "gold", "进入复盘或报告输出。"),
};

export const v4SentimentTags: Record<V4Sentiment, V4TagDefinition> = {
  positive: tag("sentiment", "positive", "正向", "jade", "正向反馈或机会信号。"),
  neutral: tag("sentiment", "neutral", "中性", "slate", "中性观察或待验证信号。"),
  negative: tag("sentiment", "negative", "负向", "red", "负向反馈或风险信号。"),
};

export const v4WorkflowTags: Record<string, V4TagDefinition> = {
  dashboard: tag("workflow", "dashboard", "项目总览", "accent", "Dashboard 摘要和入口。"),
  analytics: tag("workflow", "analytics", "数据分析", "cyan", "趋势、分布、散点和数据质量。"),
  issues: tag("workflow", "issues", "问题与工单", "amber", "Issue 证据、状态、行动工单和责任。"),
  actions: tag("workflow", "actions", "问题与工单", "gold", "问题转化为可执行工单。"),
  release: tag("workflow", "release", "版本时间线", "gold", "构建健康、版本门禁、Timeline 和复盘。"),
  signals: tag("workflow", "signals", "外部信号", "purple", "外部环境、行业、平台、社区和传播观察。"),
  content: tag("workflow", "content", "商务与内容", "purple", "FAQ、Brief、KOL、UGC 和社区解释。"),
  feedback: tag("workflow", "feedback", "玩家反馈", "jade", "评论样本、反馈筛选和社区动作。"),
  owners: tag("workflow", "owners", "团队责任与复盘", "cyan", "负责人角色、协同状态、阻塞项和复盘。"),
  report: tag("workflow", "report", "管理层摘要", "gold", "管理层摘要、发现、行动和复盘。"),
  settings: tag("workflow", "settings", "数据资产与方法", "slate", "标签规范、数据边界和版本说明。"),
};

export const v4AvailabilityTags: Record<string, V4TagDefinition> = {
  available: tag("availability", "available", "可用", "jade", "当前项目可使用。"),
  unavailable: tag("availability", "unavailable", "不可用", "disabled", "当前项目生命周期不适用。"),
  future: tag("availability", "future", "未来接入", "cyan", "需要未来数据或系统接入。"),
};

export const v4ProjectStageTags: Record<string, V4TagDefinition> = {
  launched: tag("projectStage", "launched", "上线运营", "jade", "可使用真实上线后玩家反馈样本。"),
  pre_release: tag("projectStage", "pre_release", "预发行", "red", "不得使用上线后真实玩家反馈数据。"),
  development: tag("projectStage", "development", "开发阶段", "amber", "以里程碑、构建和内容准备为主。"),
};

export function categoryTag(label: string): V4TagDefinition {
  const tone: V4Tone = /性能|配置|崩溃|稳定|技术/.test(label)
    ? "cyan"
    : /剧情|文化|内容|美术|音乐|本地化/.test(label)
      ? "purple"
      : /战斗|首小时|地图|引导/.test(label)
        ? "amber"
        : /舆情|传播|社区/.test(label)
          ? "red"
          : "slate";
  return tag("category", label, label, tone, "主题 / 问题类别标签，不代表数据来源。");
}

export function ownerRoleTag(role: string): V4TagDefinition {
  let tone: V4Tone = "slate";
  if (/技术|数据/.test(role)) tone = "cyan";
  else if (/社区/.test(role)) tone = "jade";
  else if (/客服|支持/.test(role)) tone = "slate";
  else if (/运营/.test(role)) tone = "amber";
  else if (/商务|发行|内容|策划/.test(role)) tone = "purple";
  else if (/项目|制作/.test(role)) tone = "gold";
  return tag("ownerRole", role, role, tone, "负责人角色标签，不显示真实人名。");
}

export function getV4Tag(type: V4TagType, key: string): V4TagDefinition {
  if (type === "source" && key in v4SourceTags) return v4SourceTags[key as V4SourceType];
  if (type === "priority" && key in v4PriorityTags) return v4PriorityTags[key as V4Priority];
  if (type === "severity" && key in v4SeverityTags) return v4SeverityTags[key as V4Severity];
  if (type === "status" && key in v4StatusTags) return v4StatusTags[key as V4IssueStatus];
  if (type === "sentiment" && key in v4SentimentTags) return v4SentimentTags[key as V4Sentiment];
  if (type === "workflow" && key in v4WorkflowTags) return v4WorkflowTags[key];
  if (type === "availability" && key in v4AvailabilityTags) return v4AvailabilityTags[key];
  if (type === "projectStage" && key in v4ProjectStageTags) return v4ProjectStageTags[key];
  if (type === "category") return categoryTag(key);
  if (type === "ownerRole") return ownerRoleTag(key);
  return tag(type, key, key, "slate", `${v4TagTypeLabels[type]}：${key}`);
}
