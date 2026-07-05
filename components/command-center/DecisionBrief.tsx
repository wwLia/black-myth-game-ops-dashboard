import type { DecisionBrief as DecisionBriefType } from "@/types/workflow";
import { EmptyState } from "@/components/shared/EmptyState";
import { SemanticTag } from "@/components/shared/SemanticTag";
import { SectionCard } from "@/components/shared/SectionCard";
import { StatusTag } from "@/components/shared/StatusTag";
import { cn } from "@/lib/utils";

type DecisionBriefProps = {
  data: DecisionBriefType;
};

export function DecisionBrief({ data }: DecisionBriefProps) {
  return (
    <SectionCard
      title="决策会议摘要 / Decision Brief"
      subtitle="每条摘要都保留事实、判断、建议动作、责任团队、优先级、状态和预期产出。"
      sourceType="derived"
    >
      <div className="ops-card-muted mb-4 rounded-lg px-3 py-2 text-xs leading-5 text-slate-300">{data.sampleConfidence}</div>

      {data.judgments.length ? (
        <div className="grid gap-4">
          {data.judgments.map((item) => (
            <div key={item.id} className={cn("ops-summary-pair grid gap-3 xl:grid-cols-2", getToneClassName(item.category))}>
              <article className="ops-summary-card rounded-lg border p-4 pl-5">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <SemanticTag kind="category" value="决策判断">{`判断 #${item.index}`}</SemanticTag>
                  <SemanticTag kind="category" value={item.category}>{item.category}</SemanticTag>
                </div>
                <SummaryLine label="事实" value={item.fact} />
                <SummaryLine label="判断" value={item.judgment} />
              </article>
              <article className="ops-summary-card rounded-lg border p-4 pl-5">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <SemanticTag kind="priority" value={item.priority}>{`优先级：${item.priority}`}</SemanticTag>
                  <StatusTag status={item.status} />
                </div>
                <SummaryLine label="建议动作" value={item.suggestedAction} />
                <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-slate-300">
                  <span className="font-medium text-cyan-100">责任团队：</span>
                  <SemanticTag kind="team" value={item.ownerTeam}>{item.ownerTeam}</SemanticTag>
                </div>
                <SummaryLine label="预期产出" value={item.expectedOutput} />
              </article>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState />
      )}

      <div className="mt-4 grid gap-3 md:grid-cols-3">
        <SignalCard title="风险升级提示" value={data.escalationWarning} tone="risk" />
        <SignalCard title="继续观察信号" value={data.monitoringSignal} tone="observe" />
        <SignalCard title="传播机会提示" value={data.publishingOpportunity} tone="opportunity" />
      </div>
    </SectionCard>
  );
}

function SignalCard({ title, value, tone }: { title: string; value: string; tone: "risk" | "observe" | "opportunity" }) {
  const className =
    tone === "risk"
      ? "border-rose-300/35 bg-rose-300/8 text-rose-100"
      : tone === "observe"
        ? "border-cyan-300/28 bg-cyan-300/8 text-cyan-100"
        : "border-emerald-300/30 bg-emerald-300/8 text-emerald-100";

  return (
    <article className={cn("rounded-lg border p-3", className)}>
      <h3 className="text-sm font-semibold">{title}</h3>
      <p className="mt-2 text-xs leading-5 text-slate-300">{value}</p>
    </article>
  );
}

function SummaryLine({ label, value }: { label: string; value: string }) {
  return (
    <p className="mt-2 text-sm leading-6 text-slate-300">
      <span className="font-medium text-cyan-100">{`${label}：`}</span>
      {value}
    </p>
  );
}

function getToneClassName(category: string): string {
  if (/风险|负|流失|体验/.test(category)) {
    return "ops-summary-risk";
  }

  if (/机会|口碑|传播/.test(category)) {
    return "ops-summary-opportunity";
  }

  return "ops-summary-neutral";
}
