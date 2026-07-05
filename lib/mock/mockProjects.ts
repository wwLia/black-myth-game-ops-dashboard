import type { GameProject } from "@/types/project";

export const gameProjects: GameProject[] = [
  {
    id: "black-myth-wukong",
    name: "黑神话：悟空",
    shortName: "悟空",
    lifecycle: "launched",
    heroImage: "/project-assets/bg-wukong.jpg",
    availableData: ["Steam 评论样本", "推荐状态", "游戏时长", "评论文本"],
    primaryKpis: ["有效评论数", "推荐率", "不推荐评论数", "高优先级负评", "待验证 Issue", "团队责任分布", "复盘输出"],
    enabledModules: ["Command Core", "Issue Center", "Issue Detail", "Owner View", "Diagnosis", "Quadrant", "Brief", "Timeline", "Review Output", "External Signal Radar"],
    disabledModules: [],
    dataBoundaryNote: "当前项目已接入公开 Steam 评论样本；所有行动状态、截止时间与内部处理流程仍为 Mock / 未来接入示意。",
  },
  {
    id: "black-myth-zhongkui",
    name: "黑神话：钟馗",
    shortName: "钟馗",
    lifecycle: "pre_release",
    heroImage: "/project-assets/bg-zhongkui.jpg",
    availableData: ["Mock 外部信号", "未来可接入愿望单", "未来可接入预约", "未来可接入 PV 播放", "未来可接入社媒讨论", "未来可接入媒体报道"],
    primaryKpis: ["外部信号数量 Mock", "传播机会数量 Mock", "文化理解风险 Mock", "媒体 / KOL 选题 Mock", "未来数据接入清单"],
    enabledModules: ["Command Core", "External Signal Radar", "发行筹备 Brief", "预发行工作流", "Timeline", "Future Integrations"],
    disabledModules: ["Steam 评论推荐率", "游戏时长分布", "真实玩家负评工单", "玩家四象限"],
    dataBoundaryNote: "该项目当前尚未接入真实 Steam 评论样本、游戏时长或玩家反馈工单；页面仅展示 Mock / 未来接入 / 外部信号示意。",
  },
];

export const defaultProjectId = "black-myth-wukong";
