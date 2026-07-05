import type { ExternalSignal, GameProject } from "@/types/project";
import { EmptyState } from "@/components/shared/EmptyState";
import { SemanticTag } from "@/components/shared/SemanticTag";
import { SectionCard } from "@/components/shared/SectionCard";

type PreReleaseWorkflowPanelProps = {
  project: GameProject;
  signals: ExternalSignal[];
  linkedIssueSignalIds: string[];
};

export function PreReleaseWorkflowPanel({ project, signals, linkedIssueSignalIds }: PreReleaseWorkflowPanelProps) {
  const workflows = [
    {
      title: "市场期待信号",
      owner: "发行",
      output: "期待问题清单 / 传播主轴假设",
      source: "Mock 外部信号",
    },
    {
      title: "内容传播机会",
      owner: "商务 / 代理商协作",
      output: "媒体 / KOL 选题池",
      source: "Mock 演示",
    },
    {
      title: "文化理解风险",
      owner: "社区",
      output: "文化背景 FAQ / 媒体问答",
      source: "Mock 演示",
    },
    {
      title: "未来数据接入",
      owner: "项目管理",
      output: "愿望单、预约、PV、社媒、媒体报道接入排期",
      source: "未来可接入",
    },
  ] as const;

  return (
    <SectionCard
      title="预发行工作流 / Issue Center"
      subtitle={`${project.name} 当前不展示真实玩家工单，仅展示预发行 Mock / 未来接入任务。`}
      sourceType="mock"
    >
      <div className="grid gap-3">
        {workflows.map((workflow) => (
          <article key={workflow.title} className="ops-card-muted ops-hoverable-card rounded-lg p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <SemanticTag kind="category" value={workflow.title}>{workflow.title}</SemanticTag>
                <SemanticTag kind="team" value={workflow.owner}>{workflow.owner}</SemanticTag>
              </div>
              <SemanticTag kind="source" value={workflow.source.includes("未来") ? "future" : "mock"}>
                {workflow.source}
              </SemanticTag>
            </div>
            <p className="mt-2 text-sm leading-6 text-slate-300">{workflow.output}</p>
          </article>
        ))}
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <div className="ops-card-muted rounded-lg p-3">
          <h3 className="text-sm font-semibold text-white">已关联外部信号</h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {signals.filter((signal) => linkedIssueSignalIds.includes(signal.signal_id)).length ? (
              signals
                .filter((signal) => linkedIssueSignalIds.includes(signal.signal_id))
                .map((signal) => (
                  <SemanticTag key={signal.signal_id} kind="status" value="验证中" active>
                    {signal.signal_id}
                  </SemanticTag>
                ))
            ) : (
              <span className="text-xs text-slate-500">尚未关联 Mock Issue。</span>
            )}
          </div>
        </div>
        <EmptyState message="该项目当前尚未接入真实评论样本，玩家负评工单将在上线或数据接入后启用。" />
      </div>
    </SectionCard>
  );
}
