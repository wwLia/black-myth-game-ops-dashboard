import type { Brief } from "@/types/brief";
import { EmptyState } from "@/components/shared/EmptyState";
import { SemanticTag } from "@/components/shared/SemanticTag";
import { SectionCard } from "@/components/shared/SectionCard";

type PublishingBriefGeneratorProps = {
  briefs: Brief[];
};

export function PublishingBriefGenerator({ briefs }: PublishingBriefGeneratorProps) {
  return (
    <SectionCard
      title="发行与内容 Brief / Brief Generator"
      subtitle="基于评论样本与规则推导生成结构化草案；不导出文件，不生成海外语言分析。"
      sourceType="derived"
    >
      {briefs.length ? (
        <div className="grid gap-3 xl:grid-cols-2">
          {briefs.map((brief) => (
            <article key={brief.id} className="ops-card ops-hoverable-card rounded-lg p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <SemanticTag kind="action" value={brief.type}>{brief.type}</SemanticTag>
                <SemanticTag kind="action" value={brief.channel}>{brief.channel}</SemanticTag>
              </div>
              <h3 className="mt-3 text-base font-semibold text-white">{brief.topic}</h3>
              <dl className="mt-3 grid gap-2 text-sm leading-6 text-slate-300">
                <BriefLine label="数据依据" value={brief.evidence} />
                <BriefLine label="目标人群" value={brief.targetAudience} />
                <BriefLine label="建议形式" value={brief.contentFormat} />
                <BriefLine label="典型评论" value={brief.representativeReview} />
                <BriefLine label="风险提示" value={brief.riskNote} />
                <BriefLine label="建议负责人" value={brief.owner} tagKind="team" />
                <BriefLine label="下一步" value={brief.nextAction} />
              </dl>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState />
      )}

      <div className="ops-card-muted mt-4 rounded-lg px-3 py-2 text-xs leading-5 text-slate-300">
        未来接入多语言评论后，可支持本地化内容分析。
      </div>
    </SectionCard>
  );
}

function BriefLine({ label, value, tagKind }: { label: string; value: string; tagKind?: "team" }) {
  return (
    <div>
      <dt className="inline font-medium text-cyan-100">{`${label}：`}</dt>
      <dd className="inline">{tagKind ? <SemanticTag kind={tagKind} value={value}>{value}</SemanticTag> : value}</dd>
    </div>
  );
}
