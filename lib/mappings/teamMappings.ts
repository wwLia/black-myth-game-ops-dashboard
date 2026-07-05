import type { IssueType, TeamOwner } from "@/types/issue";
import type { Review } from "@/types/dashboard";

export const teamOwners: TeamOwner[] = [
  "技术",
  "策划",
  "发行",
  "社区",
  "客服",
  "运营",
  "项目管理",
  "商务 / 代理商协作",
];

export function inferIssueType(topic: string, reviews: Review[]): IssueType {
  const text = `${topic} ${reviews.map((review) => review.content).join(" ")}`;

  if (/性能|掉帧|卡顿|崩溃|Bug|bug|闪退|优化/.test(text)) {
    return "性能稳定性";
  }

  if (/安装|配置|启动|兼容|显卡|驱动/.test(text)) {
    return "配置 / 安装";
  }

  if (/Boss|boss|难度|战斗|打击|操作|机制/.test(text)) {
    return "战斗体验";
  }

  if (/地图|引导|路线|迷路|新手|首小时|教程/.test(text)) {
    return "地图 / 引导";
  }

  if (/剧情|文化|文本|理解|叙事/.test(text)) {
    return "剧情理解";
  }

  if (/退款|价格|购买|预期|值不值/.test(text)) {
    return "退款 / 购买预期";
  }

  if (/舆情|媒体|争议|传播|节奏/.test(text)) {
    return "社区舆情";
  }

  if (reviews.some((review) => review.playtimeHours < 2 && isNegative(review))) {
    return "首小时体验";
  }

  if (reviews.some((review) => !isNegative(review))) {
    return "内容素材机会";
  }

  return "其他待拆解";
}

export function inferOwner(issueType: IssueType, topic: string): TeamOwner {
  if (issueType === "性能稳定性" || issueType === "配置 / 安装") {
    return "技术";
  }

  if (issueType === "战斗体验" || issueType === "地图 / 引导" || issueType === "剧情理解" || issueType === "首小时体验") {
    return "策划";
  }

  if (issueType === "退款 / 购买预期") {
    return "客服";
  }

  if (issueType === "社区舆情" || topic.includes("价格") || topic.includes("购买")) {
    return "发行";
  }

  if (issueType === "传播机会" || issueType === "内容素材机会") {
    return "商务 / 代理商协作";
  }

  return "社区";
}

export function inferCollaborators(owner: TeamOwner, issueType: IssueType): TeamOwner[] {
  const collaborators = new Set<TeamOwner>(["项目管理"]);

  if (owner !== "社区") {
    collaborators.add("社区");
  }

  if (issueType === "性能稳定性" || issueType === "配置 / 安装") {
    collaborators.add("客服");
  }

  if (issueType === "战斗体验" || issueType === "地图 / 引导" || issueType === "剧情理解" || issueType === "首小时体验") {
    collaborators.add("技术");
  }

  if (issueType === "社区舆情" || issueType === "退款 / 购买预期") {
    collaborators.add("发行");
    collaborators.add("客服");
  }

  if (issueType === "内容素材机会" || issueType === "传播机会") {
    collaborators.add("发行");
    collaborators.add("商务 / 代理商协作");
  }

  collaborators.delete(owner);
  return Array.from(collaborators);
}

export function inferSuggestedAction(issueType: IssueType, topic: string): string {
  if (issueType === "性能稳定性") {
    return "建议先抽样复核配置、卡顿、崩溃和性能描述，确认是否进入修复验证或性能公告。";
  }

  if (issueType === "配置 / 安装") {
    return "建议整理配置门槛、启动失败和安装路径问题，准备客服话术与 FAQ。";
  }

  if (issueType === "战斗体验") {
    return "建议复核 Boss、难度、战斗反馈和后期体验路径，形成策划验证清单。";
  }

  if (issueType === "地图 / 引导") {
    return "建议拆解迷路、引导和首小时体验反馈，判断是否需要攻略、FAQ 或版本优化。";
  }

  if (issueType === "剧情理解") {
    return "建议社区侧补充解释材料，发行侧复核是否适合转化为内容选题。";
  }

  if (issueType === "社区舆情") {
    return "建议先复核典型语境，再准备社区说明和媒体 Brief，不直接下确定性结论。";
  }

  if (issueType === "退款 / 购买预期") {
    return "建议客服和发行共同核验购买预期、配置门槛和退款表达，准备可验证口径。";
  }

  if (issueType === "内容素材机会" || issueType === "传播机会") {
    return `建议围绕“${topic}”筛选正向典型评论，形成 KOL、媒体或 UGC 内容候选。`;
  }

  return "建议先人工复核评论样本，拆分为可行动的问题单。";
}

function isNegative(review: Review): boolean {
  return review.recommendationGroup === "不推荐" || review.sentimentText === "负向" || review.sentiment === "negative";
}
