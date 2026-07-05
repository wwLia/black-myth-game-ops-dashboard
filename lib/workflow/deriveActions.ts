import type { Review } from "@/types/dashboard";
import type { Brief } from "@/types/brief";
import type { Issue, TeamOwner } from "@/types/issue";
import type { DecisionBrief, DecisionBriefItem } from "@/types/workflow";
import { getTopNegativeTopic, getTopTopics, isNegativeReview } from "@/lib/analytics/calculateThemes";

export function deriveDecisionBrief(reviews: Review[], issues: Issue[]): DecisionBrief {
  if (reviews.length < 1) {
    return {
      judgments: [],
      escalationWarning: "当前筛选条件下暂无足够数据生成该模块。",
      monitoringSignal: "暂无可观察信号。",
      publishingOpportunity: "暂无可提炼机会。",
      sampleConfidence: "当前筛选样本较少，建议仅作方向性观察。",
      sourceType: "derived",
    };
  }

  const highImpactIssue = issues.find((issue) => issue.impactLevel === "高") ?? issues[0];
  const earlyNegative = reviews.filter((review) => review.playtimeHours < 10 && isNegativeReview(review));
  const deepNegative = reviews.filter((review) => review.playtimeHours >= 10 && isNegativeReview(review));
  const positiveReviews = reviews.filter((review) => !isNegativeReview(review));
  const topPositiveTopic = getTopTopics(positiveReviews, 1)[0] ?? "暂无明显正向主题";
  const topNegativeTopic = getTopNegativeTopic(reviews);
  const sampleConfidence =
    reviews.length < 20
      ? "当前筛选样本较少，建议仅作方向性观察。"
      : `当前筛选样本 ${reviews.length.toLocaleString("zh-CN")} 条，可用于样本内方向性判断；规则推导仍需人工复核。`;

  const judgments: DecisionBriefItem[] = [
    {
      id: "top-risk",
      index: 1,
      category: highImpactIssue?.riskTags[0] ?? "高优先级风险",
      fact: highImpactIssue
        ? `${highImpactIssue.topic} 相关样本 ${highImpactIssue.reviewCount.toLocaleString("zh-CN")} 条，影响等级为${highImpactIssue.impactLevel}。`
        : `当前 Top 负面主题为“${topNegativeTopic}”。`,
      judgment: highImpactIssue
        ? "该问题具备进入跨团队复核的优先级，但处理状态为 Mock 流程演示。"
        : "当前仍需补充样本以确认是否形成稳定问题。",
      suggestedAction: highImpactIssue?.suggestedAction ?? "建议先人工复核负向主题和典型评论。",
      ownerTeam: highImpactIssue?.owner ?? "项目管理",
      priority: highImpactIssue?.impactLevel ?? "中",
      status: highImpactIssue?.status ?? "待验证",
      expectedOutput: "结构化问题单、责任团队、验证口径和下一步动作。",
      sourceType: "derived",
    },
    {
      id: "playtime-split",
      index: 2,
      category: earlyNegative.length > deepNegative.length ? "早期体验风险" : "深度体验风险",
      fact: `低时长负向 ${earlyNegative.length.toLocaleString("zh-CN")} 条，高时长负向 ${deepNegative.length.toLocaleString("zh-CN")} 条。`,
      judgment:
        earlyNegative.length > deepNegative.length
          ? "负向信号更偏早期体验，建议验证首小时配置、引导和购买预期。"
          : "负向信号更偏深度体验，建议进入版本复盘与系统性问题验证。",
      suggestedAction:
        earlyNegative.length > deepNegative.length
          ? "建立首小时体验 Issue，联动技术、策划、客服和社区复核。"
          : "建立深度体验 Issue，联动策划、技术和社区进行版本复盘。",
      ownerTeam: "项目管理",
      priority: Math.max(earlyNegative.length, deepNegative.length) >= 8 ? "高" : "中",
      status: "待验证",
      expectedOutput: "按玩家阶段拆解的问题清单和验证路径。",
      sourceType: "derived",
    },
    {
      id: "publishing-opportunity",
      index: 3,
      category: "传播机会",
      fact: positiveReviews.length
        ? `推荐或正向样本中较突出的主题为“${topPositiveTopic}”。`
        : "当前筛选范围内缺少足够正向样本。",
      judgment: positiveReviews.length
        ? "该主题可作为内容传播素材候选，但需要人工复核语境。"
        : "当前不建议生成对外传播结论。",
      suggestedAction: positiveReviews.length
        ? "筛选典型评论，生成媒体 Brief、KOL 视频或 UGC 活动候选。"
        : "继续观察正向评论积累，再判断是否进入内容 Brief。",
      ownerTeam: "发行",
      priority: positiveReviews.length >= 8 ? "中" : "低",
      status: "持续观察",
      expectedOutput: "内容主题、目标人群、推荐渠道和风险提示。",
      sourceType: "derived",
    },
  ];

  return {
    judgments,
    escalationWarning: highImpactIssue
      ? `${highImpactIssue.topic} 已标记为${highImpactIssue.impactLevel}影响，建议由${highImpactIssue.owner}牵头复核。`
      : "暂无需要升级的高影响问题。",
    monitoringSignal: issues.some((issue) => issue.status === "持续观察")
      ? "存在持续观察状态的问题，建议在后续评论样本更新后复核。"
      : "当前问题多处于待验证或处理中状态，建议先补证据。",
    publishingOpportunity: positiveReviews.length
      ? `可围绕“${topPositiveTopic}”生成社区、KOL 或媒体内容候选。`
      : "暂无稳定传播机会信号。",
    sampleConfidence,
    sourceType: "derived",
  };
}

export function deriveBriefs(reviews: Review[], issues: Issue[]): Brief[] {
  const highImpactIssue = issues.find((issue) => issue.impactLevel === "高" || issue.needsEscalation) ?? issues[0];
  const positiveReviews = reviews.filter((review) => !isNegativeReview(review));
  const opportunityTopic = getTopTopics(positiveReviews, 1)[0] ?? highImpactIssue?.topic ?? "待验证主题";
  const positiveRepresentative = positiveReviews[0]?.content ?? "当前筛选条件下暂无可引用正向评论。";

  const briefs: Brief[] = [
    {
      id: "brief-faq",
      type: "社区 FAQ 草案",
      topic: highImpactIssue?.topic ?? "高优先级反馈",
      evidence: highImpactIssue
        ? `${highImpactIssue.reviewCount.toLocaleString("zh-CN")} 条相关评论，影响等级 ${highImpactIssue.impactLevel}。`
        : "当前筛选条件下暂无稳定问题证据。",
      targetAudience: "受影响玩家与社区讨论人群",
      channel: "FAQ",
      contentFormat: "问答清单与验证说明",
      representativeReview: highImpactIssue?.representativeReview.content ?? "暂无典型评论。",
      riskNote: "发布前需确认问题边界，避免把规则推导当作官方结论。",
      owner: "社区",
      nextAction: "由社区和责任团队复核 FAQ 口径。",
      sourceType: "derived",
    },
    {
      id: "brief-guide",
      type: "攻略选题建议",
      topic: highImpactIssue?.topic ?? "首小时体验",
      evidence: "来自当前筛选评论的主题和用户阶段推导。",
      targetAudience: "新玩家、轻度体验玩家",
      channel: "攻略",
      contentFormat: "首小时引导、Boss 或地图路线攻略",
      representativeReview: highImpactIssue?.representativeReview.content ?? "暂无典型评论。",
      riskNote: "攻略内容不能替代产品问题修复，需要与问题验证并行。",
      owner: "社区",
      nextAction: "筛选可解释问题，拆成攻略标题和验证说明。",
      sourceType: "derived",
    },
    {
      id: "brief-kol",
      type: "KOL 视频选题建议",
      topic: opportunityTopic,
      evidence: positiveReviews.length
        ? `正向或推荐样本中“${opportunityTopic}”较突出。`
        : "当前正向样本不足，仅作为结构示意。",
      targetAudience: "潜在玩家、核心玩家和内容创作者",
      channel: "KOL 视频",
      contentFormat: "玩法亮点、文化表达或 Boss 体验选题",
      representativeReview: positiveRepresentative,
      riskNote: "未来接入多语言评论后，可支持本地化内容分析。",
      owner: "商务 / 代理商协作",
      nextAction: "整理素材候选并同步发行团队复核。",
      sourceType: "derived",
    },
    {
      id: "brief-media",
      type: "媒体 Brief 摘要",
      topic: opportunityTopic,
      evidence: "由正向评论主题和典型评论提炼，不包含销量或 ROI 推断。",
      targetAudience: "媒体、代理商、发行团队",
      channel: "媒体 Brief",
      contentFormat: "主题卖点、评论证据、风险边界",
      representativeReview: positiveRepresentative,
      riskNote: "不能声称代表全量玩家或官方业务数据。",
      owner: "发行",
      nextAction: "发行侧复核表达边界并准备素材列表。",
      sourceType: "derived",
    },
    {
      id: "brief-ugc",
      type: "UGC 活动建议",
      topic: opportunityTopic,
      evidence: "来自正向评论主题聚合和用户分层推导。",
      targetAudience: "核心口碑用户和社区创作者",
      channel: "UGC 活动",
      contentFormat: "主题征集、攻略挑战、评论故事征集",
      representativeReview: positiveRepresentative,
      riskNote: "活动主题需避开未验证争议点。",
      owner: "社区",
      nextAction: "筛选正向高时长玩家评论，形成活动主题草案。",
      sourceType: "derived",
    },
    {
      id: "brief-high-priority-feedback",
      type: "高优先级反馈单",
      topic: highImpactIssue?.topic ?? "待验证问题",
      evidence: highImpactIssue
        ? `问题单 ${highImpactIssue.issue_id}，证据强度 ${highImpactIssue.evidenceStrength}。`
        : "当前无高优先级问题。",
      targetAudience: "项目管理、责任团队、协同团队",
      channel: "开发者内容",
      contentFormat: "问题概览、证据、建议动作、复盘标记",
      representativeReview: highImpactIssue?.representativeReview.content ?? "暂无典型评论。",
      riskNote: "该反馈单为规则推导和 Mock 流程示意，需要责任团队复核。",
      owner: highImpactIssue?.owner ?? ("项目管理" as TeamOwner),
      nextAction: "确认负责人、验证证据并决定是否进入版本复盘。",
      sourceType: "derived",
    },
  ];

  return briefs;
}
