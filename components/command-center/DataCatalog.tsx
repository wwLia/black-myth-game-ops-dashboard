import type { ReactNode } from "react";
import type { DataCatalogItem, DataQualitySummary } from "@/types/workflow";
import { DataSourceBadge } from "@/components/DataSourceBadge";
import { DataQualityPanel } from "@/components/command-center/DataQualityPanel";
import { SemanticTag } from "@/components/shared/SemanticTag";
import { SectionCard } from "@/components/shared/SectionCard";

type DataCatalogProps = {
  items: DataCatalogItem[];
  quality: DataQualitySummary;
};

export function DataCatalog({ items, quality }: DataCatalogProps) {
  return (
    <SectionCard
      title="数据资产与方法说明 / Data Catalog"
      subtitle="明确每个指标的数据来源、计算口径、可用边界和未来接入方式。"
      sourceType="future"
    >
      <DataQualityPanel quality={quality} />
      <details className="ops-card-muted mt-4 rounded-lg p-4">
        <summary className="cursor-pointer text-sm font-semibold text-cyan-100">标签颜色说明</summary>
        <div className="mt-3 grid gap-3 text-sm leading-6 text-slate-300 md:grid-cols-2">
          <ColorRule
            label="风险与优先级"
            tags={[
              <SemanticTag key="risk" kind="risk" value="口碑风险">风险 rose / amber</SemanticTag>,
              <SemanticTag key="priority" kind="priority" value="高优先级">高优先级</SemanticTag>,
            ]}
            text="风险类标签使用 rose / amber，高风险和高优先级会比普通标签更突出。"
          />
          <ColorRule
            label="正向与机会"
            tags={[
              <SemanticTag key="green" kind="sentiment" value="正向">green / cyan</SemanticTag>,
              <SemanticTag key="opportunity" kind="risk" value="传播机会">传播机会</SemanticTag>,
            ]}
            text="正向评论、机会和可传播内容使用 green / cyan。"
          />
          <ColorRule
            label="团队与状态"
            tags={[
              <SemanticTag key="team" kind="team" value="技术">团队固定色</SemanticTag>,
              <SemanticTag key="status" kind="status" value="处理中">流程状态色</SemanticTag>,
            ]}
            text="团队标签按责任团队固定颜色，状态标签按流程阶段固定颜色。"
          />
          <ColorRule
            label="数据边界"
            tags={[
              <SemanticTag key="mock" kind="source" value="mock">Mock</SemanticTag>,
              <SemanticTag key="future" kind="source" value="future">未来接入</SemanticTag>,
            ]}
            text="Mock 与未来接入使用独立颜色，避免和真实样本、分析推导混淆。"
          />
        </div>
      </details>
      <div className="ops-card-muted ops-scrollbar mt-4 overflow-x-auto rounded-lg">
        <table className="min-w-[920px] w-full border-collapse text-left text-sm">
          <thead className="border-b border-cyan-300/16 text-xs text-cyan-100">
            <tr>
              <th className="px-3 py-3 font-semibold">指标名称</th>
              <th className="px-3 py-3 font-semibold">数据来源</th>
              <th className="px-3 py-3 font-semibold">数据类型</th>
              <th className="px-3 py-3 font-semibold">计算口径</th>
              <th className="px-3 py-3 font-semibold">是否可用于结论</th>
              <th className="px-3 py-3 font-semibold">局限性</th>
              <th className="px-3 py-3 font-semibold">未来接入方式</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80 text-slate-300">
            {items.map((item) => (
              <tr key={item.metricName} className="align-top">
                <td className="px-3 py-3 font-medium text-white">{item.metricName}</td>
                <td className="px-3 py-3">{item.dataSource}</td>
                <td className="px-3 py-3">
                  <DataSourceBadge sourceType={item.dataType} />
                </td>
                <td className="px-3 py-3">{item.calculationMethod}</td>
                <td className="px-3 py-3">{item.usableForConclusion}</td>
                <td className="px-3 py-3">{item.limitation}</td>
                <td className="px-3 py-3">{item.futureIntegration}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </SectionCard>
  );
}

function ColorRule({ label, tags, text }: { label: string; tags: ReactNode[]; text: string }) {
  return (
    <div className="rounded border border-slate-700/70 bg-slate-950/30 p-3">
      <h3 className="text-xs font-semibold text-white">{label}</h3>
      <div className="mt-2 flex flex-wrap gap-2">{tags}</div>
      <p className="mt-2 text-xs text-slate-400">{text}</p>
    </div>
  );
}
