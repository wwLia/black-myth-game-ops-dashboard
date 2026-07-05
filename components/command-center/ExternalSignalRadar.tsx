"use client";

import type { ExternalSignal } from "@/types/project";
import { DataSourceBadge } from "@/components/DataSourceBadge";
import { SemanticTag } from "@/components/shared/SemanticTag";
import { SectionCard } from "@/components/shared/SectionCard";
import { cn } from "@/lib/utils";

type ExternalSignalRadarProps = {
  signals: ExternalSignal[];
  selectedSignalId?: string;
  generatedBriefSignalIds: string[];
  timelineSignalIds: string[];
  linkedIssueSignalIds: string[];
  onSignalSelect: (signalId: string) => void;
  onGenerateBrief: (signalId: string) => void;
  onAddTimeline: (signalId: string) => void;
  onLinkIssue: (signalId: string) => void;
};

export function ExternalSignalRadar({
  signals,
  selectedSignalId,
  generatedBriefSignalIds,
  timelineSignalIds,
  linkedIssueSignalIds,
  onSignalSelect,
  onGenerateBrief,
  onAddTimeline,
  onLinkIssue,
}: ExternalSignalRadarProps) {
  const selectedSignal = signals.find((signal) => signal.signal_id === selectedSignalId) ?? signals[0];

  return (
    <SectionCard
      title="外部信号雷达 / External Signal Radar"
      subtitle="每日外部环境扫描示意；当前为 Mock / Public Reference / Future Integration，不替代内部数据结论。"
      sourceType="mock"
      action={<DataSourceBadge sourceType="future" label="未来可接入 RSS / News API / 社媒 / KOL 数据" />}
    >
      <div className="grid gap-4 xl:grid-cols-[1.05fr_0.95fr]">
        <div className="grid gap-2">
          {signals.map((signal) => {
            const active = selectedSignal?.signal_id === signal.signal_id;
            const hasBrief = generatedBriefSignalIds.includes(signal.signal_id);
            const inTimeline = timelineSignalIds.includes(signal.signal_id);
            const linked = linkedIssueSignalIds.includes(signal.signal_id);

            return (
              <button
                key={signal.signal_id}
                type="button"
                onClick={() => onSignalSelect(signal.signal_id)}
                className={cn(
                  "ops-focus-ring ops-signal-card rounded-lg border p-3 text-left transition",
                  active ? "is-selected border-cyan-300/70 bg-cyan-300/10" : "border-slate-700/65 bg-slate-950/30 hover:border-cyan-300/45",
                  signal.risk_or_opportunity === "风险" && "is-risk",
                  signal.risk_or_opportunity === "机会" && "is-opportunity",
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <SemanticTag kind="category" value={signal.signal_type}>{signal.signal_type}</SemanticTag>
                    <SemanticTag kind="team" value={signal.related_team}>{signal.related_team}</SemanticTag>
                    <SemanticTag kind="priority" value={signal.relevance}>{`相关度：${signal.relevance}`}</SemanticTag>
                  </div>
                  <DataSourceBadge sourceType={signal.sourceType} label={signal.data_source_type} />
                </div>
                <h3 className="mt-2 text-sm font-semibold leading-5 text-white">{signal.title}</h3>
                <p className="mt-1 text-xs leading-5 text-slate-400">{signal.suggested_action}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {hasBrief ? <SemanticTag kind="action" value="Brief" active>已生成 Brief</SemanticTag> : null}
                  {inTimeline ? <SemanticTag kind="action" value="进入复盘" active>已加入时间线</SemanticTag> : null}
                  {linked ? <SemanticTag kind="status" value="验证中" active>已关联 Issue 示意</SemanticTag> : null}
                </div>
              </button>
            );
          })}
        </div>

        {selectedSignal ? (
          <article className="ops-card-muted rounded-lg p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <SemanticTag kind="category" value={selectedSignal.risk_or_opportunity}>
                {selectedSignal.risk_or_opportunity}
              </SemanticTag>
              <span className="text-xs text-slate-500">{selectedSignal.published_at}</span>
            </div>
            <h3 className="mt-3 text-base font-semibold text-white">{selectedSignal.title}</h3>
            <dl className="mt-3 grid gap-2 text-sm leading-6 text-slate-300">
              <SignalLine label="来源" value={selectedSignal.source} />
              <SignalLine label="责任团队" value={selectedSignal.related_team} />
              <SignalLine label="建议动作" value={selectedSignal.suggested_action} />
              <SignalLine label="数据边界" value={`${selectedSignal.data_source_type}；仅用于外部环境扫描示意。`} />
            </dl>
            <div className="mt-4 grid gap-2 sm:grid-cols-3 xl:grid-cols-1 2xl:grid-cols-3">
              <RadarActionButton active={generatedBriefSignalIds.includes(selectedSignal.signal_id)} onClick={() => onGenerateBrief(selectedSignal.signal_id)}>
                生成 Brief
              </RadarActionButton>
              <RadarActionButton active={timelineSignalIds.includes(selectedSignal.signal_id)} onClick={() => onAddTimeline(selectedSignal.signal_id)}>
                加入时间线
              </RadarActionButton>
              <RadarActionButton active={linkedIssueSignalIds.includes(selectedSignal.signal_id)} onClick={() => onLinkIssue(selectedSignal.signal_id)}>
                关联 Issue
              </RadarActionButton>
            </div>
          </article>
        ) : null}
      </div>
    </SectionCard>
  );
}

function SignalLine({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="inline font-medium text-cyan-100">{`${label}：`}</dt>
      <dd className="inline">{value}</dd>
    </div>
  );
}

function RadarActionButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "ops-focus-ring rounded-md border px-3 py-2 text-xs transition",
        active
          ? "border-cyan-300/65 bg-cyan-300/15 text-cyan-100"
          : "border-slate-700 bg-slate-950/35 text-slate-300 hover:border-cyan-300/45 hover:text-cyan-100",
      )}
    >
      {children}
    </button>
  );
}
