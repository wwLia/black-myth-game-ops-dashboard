import type { GameProject } from "@/types/project";
import { DataSourceBadge } from "@/components/DataSourceBadge";
import { EmptyState } from "@/components/shared/EmptyState";
import { SectionCard } from "@/components/shared/SectionCard";

type ProjectDataUnavailablePanelProps = {
  project: GameProject;
  title: string;
};

export function ProjectDataUnavailablePanel({ project, title }: ProjectDataUnavailablePanelProps) {
  return (
    <SectionCard
      title={title}
      subtitle={`${project.name} 当前生命周期为预发行，真实玩家样本模块降级为未来接入说明。`}
      sourceType="future"
      action={<DataSourceBadge sourceType="future" />}
    >
      <EmptyState message="该项目当前尚未接入真实评论样本，相关模块将在上线或数据接入后启用。" />
      <div className="ops-card-muted mt-3 rounded-lg px-3 py-2 text-xs leading-5 text-slate-400">
        未来可接入：愿望单、预约、PV 播放、社媒讨论、媒体报道、Steam 评论样本、客服工单和内部版本节点。
      </div>
    </SectionCard>
  );
}
