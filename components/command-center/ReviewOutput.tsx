import type { ReviewOutput as ReviewOutputType } from "@/types/workflow";
import { SemanticTag } from "@/components/shared/SemanticTag";
import { SectionCard } from "@/components/shared/SectionCard";

type ReviewOutputProps = {
  output: ReviewOutputType;
};

export function ReviewOutput({ output }: ReviewOutputProps) {
  return (
    <SectionCard
      title="版本复盘输出 / Review Output"
      subtitle="基于当前 Issue Mock 状态生成复盘草案，仅作为流程演示。"
      sourceType="mock"
    >
      <div className="grid gap-3 md:grid-cols-3">
        <ReviewMetric label="本周期新增问题" value={output.newIssues} />
        <ReviewMetric label="已关闭问题" value={output.closedIssues} />
        <ReviewMetric label="仍在观察问题" value={output.monitoringIssues} />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <OutputList title="高风险主题变化" items={output.highRiskTopicChanges} />
        <OutputList title="需要跨团队同步的事项" items={output.crossTeamSyncItems.length ? output.crossTeamSyncItems : ["暂无跨团队同步事项。"]} />
        <OutputList title="已生成 FAQ" items={output.generatedFaqs.map((brief) => brief.topic)} />
        <OutputList title="已生成 Brief" items={output.generatedBriefs.map((brief) => `${brief.type}：${brief.topic}`)} />
      </div>

      <div className="mt-4 ops-card-muted rounded-lg p-3">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <SemanticTag kind="action" value="进入复盘">进入下个版本验证的问题</SemanticTag>
          <SemanticTag kind="source" value="mock">Mock 流程演示</SemanticTag>
        </div>
        <div className="flex flex-wrap gap-2">
          {output.versionVerificationIssues.length ? (
            output.versionVerificationIssues.slice(0, 6).map((issue) => (
              <SemanticTag key={issue.id} kind="priority" value="高优先级">
                {`${issue.issue_id} ${issue.topic}`}
              </SemanticTag>
            ))
          ) : (
            <span className="text-sm text-slate-500">暂无进入版本验证的问题。</span>
          )}
        </div>
      </div>
    </SectionCard>
  );
}

function ReviewMetric({ label, value }: { label: string; value: number }) {
  return (
    <article className="ops-kpi-card rounded-lg border p-4">
      <p className="text-sm text-slate-300">{label}</p>
      <strong className="mt-2 block text-3xl text-white">{value.toLocaleString("zh-CN")}</strong>
      <SemanticTag kind="source" value="mock" className="mt-3">流程演示</SemanticTag>
    </article>
  );
}

function OutputList({ title, items }: { title: string; items: string[] }) {
  return (
    <article className="ops-card-muted ops-hoverable-card rounded-lg p-4">
      <h3 className="text-sm font-semibold text-cyan-100">{title}</h3>
      <ul className="mt-3 space-y-2 text-sm leading-6 text-slate-300">
        {(items.length ? items : ["当前筛选条件下暂无足够数据生成该模块。"]).map((item, index) => (
          <li key={`${title}-${index}-${item}`}>{item}</li>
        ))}
      </ul>
    </article>
  );
}
