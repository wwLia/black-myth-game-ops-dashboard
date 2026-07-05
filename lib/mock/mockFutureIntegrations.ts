import type { DataCatalogItem } from "@/types/workflow";

export const dataCatalogItems: DataCatalogItem[] = [
  {
    metricName: "评论总数",
    dataSource: "Steam 评论样本",
    dataType: "real",
    calculationMethod: "当前筛选范围内 review 数量",
    usableForConclusion: "可用于样本内判断",
    limitation: "不代表全量玩家或销量",
    futureIntegration: "Steam Web API / Steamworks",
  },
  {
    metricName: "推荐率",
    dataSource: "Steam 评论样本",
    dataType: "real",
    calculationMethod: "推荐评论数 / 样本评论数",
    usableForConclusion: "可用于样本内口碑观察",
    limitation: "无法证明留存或收入影响",
    futureIntegration: "Steamworks 评论与商店数据",
  },
  {
    metricName: "情绪分类",
    dataSource: "评论字段与规则",
    dataType: "derived",
    calculationMethod: "推荐状态、sentiment 字段和规则归一",
    usableForConclusion: "需要人工复核",
    limitation: "可能受讽刺、语境和空评论影响",
    futureIntegration: "人工标注样本与模型评估",
  },
  {
    metricName: "主题分类",
    dataSource: "评论 topic 字段与关键词规则",
    dataType: "derived",
    calculationMethod: "按主题字段聚合，必要时规则归类",
    usableForConclusion: "需要人工复核",
    limitation: "无法覆盖所有细分问题",
    futureIntegration: "标签体系、工单主题和社区关键词",
  },
  {
    metricName: "在线人数",
    dataSource: "前端 Mock 演示",
    dataType: "mock",
    calculationMethod: "模拟趋势，用于展示未来接入位置",
    usableForConclusion: "不可用于真实结论",
    limitation: "当前未接入真实在线数据",
    futureIntegration: "Steam Web API / SteamDB 类公开趋势源",
  },
  {
    metricName: "处理状态",
    dataSource: "前端 Mock 流程",
    dataType: "mock",
    calculationMethod: "按 Issue 顺序生成状态示意",
    usableForConclusion: "不可用于真实处理进度",
    limitation: "未连接真实任务系统",
    futureIntegration: "Jira、飞书、多维表、客服工单",
  },
  {
    metricName: "销量 / 退款 / 留存",
    dataSource: "当前未接入",
    dataType: "future",
    calculationMethod: "无",
    usableForConclusion: "当前不可用",
    limitation: "不能由评论直接推断",
    futureIntegration: "Steamworks、支付、客服和内部行为数据",
  },
];

export const futureIntegrationItems = [
  "Steam Web API / Steamworks：评论、版本、愿望单、商店侧指标。",
  "客服工单：安装、退款、重复咨询与 FAQ 验证。",
  "内部行为数据：崩溃、配置、关卡流失、留存和版本验证。",
  "社区与媒体：公告、FAQ、KOL、媒体 Brief、代理商协作。",
];
