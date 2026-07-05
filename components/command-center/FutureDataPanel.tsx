import { futureIntegrationItems } from "@/lib/mock/mockFutureIntegrations";
import { SemanticTag } from "@/components/shared/SemanticTag";
import { SectionCard } from "@/components/shared/SectionCard";

export function FutureDataPanel() {
  return (
    <SectionCard
      title="未来数据接入"
      subtitle="仅展示未来可接入方向；当前不会用这些数据生成真实结论。"
      sourceType="future"
    >
      <div className="grid gap-3 md:grid-cols-2">
        {futureIntegrationItems.map((item) => (
          <article key={item} className="ops-card-muted ops-hoverable-card rounded-lg p-4">
            <div className="mb-2">
              <SemanticTag kind="source" value="future">未来可接入</SemanticTag>
            </div>
            <p className="text-sm leading-6 text-slate-300">{item}</p>
          </article>
        ))}
      </div>
      <div className="ops-card-muted mt-4 rounded-lg px-3 py-2 text-xs leading-5 text-slate-400">
        当前未接入销量、退款、留存、愿望单或内部行为数据，因此页面不会展示这些指标的结论。
      </div>
    </SectionCard>
  );
}
