import type { SituationOverviewData } from "@/lib/analytics/calculateKpis";
import type { DataBoundary } from "@/lib/analytics/calculateThemes";
import type { GameProject, ExternalSignal } from "@/types/project";
import type { Issue } from "@/types/issue";
import type { Brief } from "@/types/brief";
import type { RoleView, TeamTaskSummary } from "@/types/workflow";
import { DataSourceBadge } from "@/components/DataSourceBadge";
import { MetricCard } from "@/components/shared/MetricCard";
import { SemanticTag } from "@/components/shared/SemanticTag";
import { SectionCard } from "@/components/shared/SectionCard";
import { getRoleWorkspace } from "@/lib/mappings/roleWorkspace";

type CommandCoreProps = {
  project: GameProject;
  role: RoleView;
  overview: SituationOverviewData;
  boundary: DataBoundary;
  issues: Issue[];
  owners: TeamTaskSummary[];
  briefs: Brief[];
  signals: ExternalSignal[];
};

export function CommandCore({ project, role, overview, boundary, issues, owners, briefs, signals }: CommandCoreProps) {
  const roleWorkspace = getRoleWorkspace(role);
  const projectMetrics =
    project.lifecycle === "launched"
      ? buildLaunchedMetrics(overview)
      : buildPreReleaseMetrics(signals);
  const highestRisk =
    project.lifecycle === "launched"
      ? issues.find((issue) => issue.impactLevel === "高")?.title ?? "当前筛选下暂无高影响问题。"
      : signals.find((signal) => signal.risk_or_opportunity === "风险")?.title ?? "当前仅有待观察外部信号。";
  const topOpportunity =
    signals.find((signal) => signal.risk_or_opportunity === "机会")?.title ??
    briefs[0]?.topic ??
    "当前筛选下暂无明确传播机会。";
  const pendingIssues = issues.filter((issue) => issue.status === "待验证").length;
  const primaryOwner = owners.find((owner) => owner.highRiskCount > 0)?.team ?? owners[0]?.team;

  return (
    <SectionCard
      title="Command Core / 中台态势核心"
      subtitle="围绕当前项目、角色、关键 KPI、风险、机会和数据可信度组织周边工作流。"
      sourceType={project.lifecycle === "launched" ? "derived" : "mock"}
      className="ops-command-core"
    >
      <div className="grid gap-4 xl:grid-cols-[0.9fr_1.5fr]">
        <div className="ops-card-muted rounded-lg p-4">
          <div className="flex flex-wrap items-center gap-2">
            <SemanticTag kind="category" value={project.lifecycle === "launched" ? "已上线" : "预发行"}>
              {project.name}
            </SemanticTag>
            <SemanticTag kind="category" value={role} active>
              {role}
            </SemanticTag>
            <DataSourceBadge sourceType={project.lifecycle === "launched" ? "real" : "mock"} />
          </div>
          <h3 className="mt-4 text-lg font-semibold text-white">{project.shortName} 工作枢纽</h3>
          <p className="mt-2 text-sm leading-6 text-slate-300">{roleWorkspace.focus}</p>
          <div className="mt-4 grid gap-2 text-xs leading-5 text-slate-400">
            <CoreLine label="数据边界" value={project.dataBoundaryNote} />
            <CoreLine label="最高风险" value={highestRisk} />
            <CoreLine label="最大机会" value={topOpportunity} />
            <CoreLine label="当前待处理" value={project.lifecycle === "launched" ? `${pendingIssues} 个待验证 Issue` : "预发行工作流仅展示 Mock / 未来接入任务"} />
            <CoreLine label="样本可信度" value={project.lifecycle === "launched" ? boundary.filterText : "尚未接入真实评论样本，不生成 Steam 评论 KPI。"} />
            {primaryOwner ? <CoreLine label="当前责任焦点" value={primaryOwner} /> : null}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {projectMetrics.map((metric) => (
            <MetricCard key={metric.id} {...metric} />
          ))}
        </div>
      </div>
    </SectionCard>
  );
}

function CoreLine({ label, value }: { label: string; value: string }) {
  return (
    <p>
      <span className="font-medium text-cyan-100">{`${label}：`}</span>
      {value}
    </p>
  );
}

function buildLaunchedMetrics(overview: SituationOverviewData) {
  const preferredIds = ["valid-reviews", "recommend-rate", "not-recommended", "high-impact", "pending-issues", "team-count"];
  return [...overview.dataMetrics, ...overview.actionMetrics]
    .filter((metric) => preferredIds.includes(metric.id))
    .sort((a, b) => preferredIds.indexOf(a.id) - preferredIds.indexOf(b.id));
}

function buildPreReleaseMetrics(signals: ExternalSignal[]) {
  const opportunities = signals.filter((signal) => signal.risk_or_opportunity === "机会").length;
  const risks = signals.filter((signal) => signal.risk_or_opportunity === "风险").length;
  const kol = signals.filter((signal) => signal.signal_type.includes("KOL") || signal.title.includes("KOL")).length;

  return [
    {
      id: "external-signals",
      label: "外部信号数量",
      value: signals.length.toLocaleString("zh-CN"),
      note: "Mock 外部环境扫描，不代表真实热度",
      tone: "cyan" as const,
      sourceType: "mock" as const,
    },
    {
      id: "signal-opportunities",
      label: "传播机会",
      value: opportunities.toLocaleString("zh-CN"),
      note: "由 Mock 信号标注得到",
      tone: "green" as const,
      sourceType: "mock" as const,
    },
    {
      id: "culture-risks",
      label: "文化理解风险",
      value: risks.toLocaleString("zh-CN"),
      note: "预发行风险假设，建议后续验证",
      tone: "rose" as const,
      sourceType: "mock" as const,
    },
    {
      id: "kol-topics",
      label: "媒体 / KOL 选题",
      value: kol.toLocaleString("zh-CN"),
      note: "选题池 Mock，不替代传播效果数据",
      tone: "purple" as const,
      sourceType: "mock" as const,
    },
    {
      id: "future-inputs",
      label: "未来接入指标",
      value: "5 类",
      note: "愿望单、预约、PV、社媒、媒体报道",
      tone: "amber" as const,
      sourceType: "future" as const,
    },
    {
      id: "steam-review-boundary",
      label: "评论类 KPI",
      value: "未启用",
      note: "尚无真实评论样本，不启用评论类指标或玩家工单",
      tone: "neutral" as const,
      sourceType: "future" as const,
    },
  ];
}
