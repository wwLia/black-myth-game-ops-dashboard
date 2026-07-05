"use client";

import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";
import { DataSourceBadge } from "@/components/DataSourceBadge";
import { SemanticTag } from "@/components/shared/SemanticTag";
import { PRODUCT_VERSION } from "@/lib/config/productVersion";
import {
  getDefaultWorkflowForRole,
  getWorkflowPriorityForRole,
  type WorkflowId,
  workflowRouteById,
} from "@/lib/config/workflowRoutes";
import { roleWorkspaces } from "@/lib/mappings/roleWorkspace";
import { gameProjects } from "@/lib/mock/mockProjects";
import { buildProjectTimeline } from "@/lib/workflow/buildProjectTimeline";
import { prepareCommandCenterModel } from "@/lib/workflow/prepareCommandCenterModel";
import { useDashboardFilters } from "@/hooks/useDashboardFilters";
import { cn } from "@/lib/utils";
import type { DashboardViewData } from "@/types/dashboard";
import type { Issue } from "@/types/issue";
import type { GameProject, GameProjectId } from "@/types/project";
import type { ProjectTimelineCurvePoint, ProjectTimelineEvent } from "@/types/timeline";
import type { RoleView } from "@/types/workflow";

type CommandHubOverviewProps = {
  dashboardData: DashboardViewData;
};

type Tone = "cyan" | "green" | "amber" | "rose" | "purple" | "neutral";
type DisplayMode = "dark" | "light";

type HubMetric = {
  label: string;
  value: string;
  note: string;
  href: string;
  tone: Tone;
};

type InsightItem = {
  fact: string;
  judgment: string;
  action: string;
  href: string;
  tone: Tone;
};

type HubPanel = {
  id: string;
  workflow: WorkflowId;
  eyebrow: string;
  title: string;
  tone: Tone;
  render: () => ReactNode;
};

const panelSlots = [
  "hub-canvas-slot-a",
  "hub-canvas-slot-b",
  "hub-canvas-slot-c",
  "hub-canvas-slot-d",
  "hub-canvas-slot-e",
  "hub-canvas-slot-f",
  "hub-canvas-slot-g",
  "hub-canvas-slot-h",
];

export function CommandHubOverview({ dashboardData }: CommandHubOverviewProps) {
  const { filters, setFilters } = useDashboardFilters(dashboardData.filters.defaults);
  const [activeProjectId, setActiveProjectId] = useState<GameProjectId>("black-myth-wukong");
  const [activeRole, setActiveRole] = useState<RoleView>("全部视角");
  const [displayMode, setDisplayMode] = useState<DisplayMode>("dark");
  const [themeReady, setThemeReady] = useState(false);
  const model = useMemo(
    () =>
      prepareCommandCenterModel({
        dashboardData,
        filters,
        activeProjectId,
        activeRole,
      }),
    [activeProjectId, activeRole, dashboardData, filters],
  );
  const timeline = useMemo(
    () =>
      buildProjectTimeline({
        project: model.activeProject,
        reviews: model.projectReviews,
        issues: model.roleIssues,
        signals: model.roleSignals,
      }),
    [model.activeProject, model.projectReviews, model.roleIssues, model.roleSignals],
  );
  const roleWorkspace = roleWorkspaces.find((workspace) => workspace.role === activeRole) ?? roleWorkspaces[0];
  const priority = getWorkflowPriorityForRole(activeRole);
  const defaultWorkflow = getDefaultWorkflowForRole(activeRole);
  const defaultWorkflowHref = buildDrilldownHref(defaultWorkflow, model.activeProject.id, activeRole, {
    focus: "role_default",
  });
  const panels = useMemo(
    () => buildPanels(model, timeline.events, timeline.curvePoints, activeRole),
    [activeRole, model, timeline.curvePoints, timeline.events],
  );
  const shellThemeClass = model.activeProject.id === "black-myth-zhongkui" ? "ops-theme-zhongkui" : "ops-theme-wukong";

  useEffect(() => {
    document.documentElement.dataset.opsProject = model.activeProject.id;
  }, [model.activeProject.id]);

  useEffect(() => {
    setDisplayMode(readInitialDisplayMode());
    setThemeReady(true);
  }, []);

  useEffect(() => {
    if (!themeReady) {
      return;
    }

    document.documentElement.dataset.opsMode = displayMode;
    document.documentElement.dataset.theme = displayMode;

    try {
      window.localStorage?.setItem("ops-display-mode", displayMode);
    } catch {
      // Some browser preview contexts may block storage; dataset keeps the active render consistent.
    }

    document.cookie = `ops-display-mode=${displayMode}; path=/; max-age=31536000; SameSite=Lax`;
  }, [displayMode, themeReady]);

  return (
    <div className={cn("ops-theme-shell mx-auto max-w-[1840px] space-y-3", shellThemeClass, displayMode === "light" && "ops-mode-light")}>
      <CommandHubHeader
        dashboardData={dashboardData}
        activeProject={model.activeProject}
        activeRole={activeRole}
        displayMode={displayMode}
        timeRange={filters.dateRange}
        onTimeRangeChange={(dateRange) => setFilters({ ...filters, dateRange })}
        onProjectChange={setActiveProjectId}
        onRoleChange={setActiveRole}
        onDisplayModeChange={setDisplayMode}
      />

      <section className="command-hub-canvas" aria-label="Command Hub Overview canvas">
        <ProjectHero
          project={model.activeProject}
          metrics={buildCoreMetrics(model, activeRole)}
          maxRisk={getMaxRisk(model)}
          topOpportunity={getTopOpportunity(model)}
          keyInsight={getKeyInsight(model)}
          defaultWorkflowHref={defaultWorkflowHref}
        />

        {panels.map((panel, index) => (
          <HubPanelFrame
            key={panel.id}
            panel={panel}
            className={panelSlots[index]}
            role={activeRole}
            active={priority.slice(0, 3).includes(panel.workflow)}
            primary={priority[0] === panel.workflow}
          />
        ))}

        <div className="hub-role-ribbon">
          <div className="min-w-0">
            <p className="ops-kicker text-[11px] uppercase">Role Workspace</p>
            <h2 className="mt-1 text-base font-semibold text-white">{activeRole} 当前首页权重</h2>
            <p className="mt-1 text-sm leading-6 text-slate-300">{roleWorkspace.focus}</p>
          </div>
          <Link
            href={defaultWorkflowHref}
            className="ops-focus-ring inline-flex shrink-0 rounded-md border border-cyan-300/45 bg-cyan-300/10 px-3 py-2 text-xs font-semibold text-cyan-100 transition hover:border-cyan-300/70"
          >
          进入推荐工作流
          </Link>
        </div>
      </section>

      <WorkflowHubStrip projectId={model.activeProject.id} role={activeRole} priority={priority} />
    </div>
  );
}

function readInitialDisplayMode(): DisplayMode {
  if (typeof window === "undefined") {
    return "dark";
  }

  try {
    const storedMode = window.localStorage?.getItem("ops-display-mode");
    if (storedMode === "light" || storedMode === "dark") {
      return storedMode;
    }
  } catch {
    // Fall through to the bootstrapped dataset.
  }

  const cookieMode = document.cookie
    .split("; ")
    .find((entry) => entry.startsWith("ops-display-mode="))
    ?.split("=")[1];
  if (cookieMode === "light" || cookieMode === "dark") {
    return cookieMode;
  }

  const rootMode = document.documentElement.dataset.opsMode ?? document.documentElement.dataset.theme;
  return rootMode === "light" || rootMode === "dark" ? rootMode : "dark";
}

function CommandHubHeader({
  dashboardData,
  activeProject,
  activeRole,
  displayMode,
  timeRange,
  onTimeRangeChange,
  onProjectChange,
  onRoleChange,
  onDisplayModeChange,
}: {
  dashboardData: DashboardViewData;
  activeProject: GameProject;
  activeRole: RoleView;
  displayMode: DisplayMode;
  timeRange: string;
  onTimeRangeChange: (dateRange: string) => void;
  onProjectChange: (projectId: GameProjectId) => void;
  onRoleChange: (role: RoleView) => void;
  onDisplayModeChange: (mode: DisplayMode) => void;
}) {
  return (
    <header className="ops-panel command-hub-topbar rounded-lg p-3">
      <div className="grid gap-3 xl:grid-cols-[minmax(280px,0.82fr)_minmax(0,1.35fr)_minmax(320px,0.95fr)] xl:items-center">
        <div className="min-w-0">
          <p className="ops-kicker text-[11px] uppercase">{PRODUCT_VERSION.name}</p>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-semibold text-white md:text-2xl">数据中台Demo</h1>
            <SemanticTag kind="category" value={PRODUCT_VERSION.label} active>
              {PRODUCT_VERSION.label}
            </SemanticTag>
          </div>
        </div>

        <div className="grid gap-2 md:grid-cols-3">
          <ControlSelect
            label="项目 / 游戏"
            value={activeProject.id}
            onChange={(value) => onProjectChange(value as GameProjectId)}
            options={gameProjects.map((project) => ({ label: project.name, value: project.id }))}
          />
          <ControlSelect
            label="角色视角"
            value={activeRole}
            onChange={(value) => onRoleChange(value as RoleView)}
            options={roleWorkspaces.map((workspace) => ({ label: workspace.role, value: workspace.role }))}
          />
          <ControlSelect
            label="时间范围"
            value={timeRange}
            onChange={onTimeRangeChange}
            options={dashboardData.filters.dateRanges.map((range) => ({ label: range, value: range }))}
          />
        </div>

        <div className="flex flex-col gap-2 xl:items-end">
          <div className="flex flex-wrap gap-2 xl:justify-end">
            <DataSourceBadge sourceType="real" />
            <DataSourceBadge sourceType="derived" />
            <DataSourceBadge sourceType="mock" />
            <DataSourceBadge sourceType="future" />
          </div>
          <div className="flex flex-wrap items-center gap-2 xl:justify-end">
            <div className="ops-mode-toggle" aria-label="显示模式">
              <button type="button" className={displayMode === "dark" ? "is-active" : ""} onClick={() => onDisplayModeChange("dark")}>
                Dark
              </button>
              <button type="button" className={displayMode === "light" ? "is-active" : ""} onClick={() => onDisplayModeChange("light")}>
                Light
              </button>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 xl:justify-end">
            <QuickLink workflow="issues" project={activeProject.id} role={activeRole} label="问题工作流" params={{ priority: "high" }} />
            <QuickLink workflow="publishing" project={activeProject.id} role={activeRole} label="发行工作流" params={{ focus: "opportunity" }} />
            <QuickLink workflow="review" project={activeProject.id} role={activeRole} label="复盘工作流" params={{ focus: "timeline" }} />
          </div>
        </div>
      </div>
    </header>
  );
}

function ControlSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: Array<{ label: string; value: string }>;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block min-w-0">
      <span className="text-[11px] text-slate-500">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="ops-filter-select ops-focus-ring mt-1 h-9 w-full rounded-md border px-2 py-1 text-xs outline-none"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function QuickLink({
  workflow,
  project,
  role,
  label,
  params,
}: {
  workflow: WorkflowId;
  project: GameProjectId;
  role: RoleView;
  label: string;
  params: Record<string, string>;
}) {
  return (
    <Link
      href={buildDrilldownHref(workflow, project, role, params)}
      className="ops-focus-ring rounded-md border border-cyan-300/35 bg-cyan-300/10 px-3 py-2 text-[11px] font-semibold text-cyan-100 transition hover:border-cyan-300/65"
    >
      {label}
    </Link>
  );
}

function ProjectHero({
  project,
  metrics,
  maxRisk,
  topOpportunity,
  keyInsight,
  defaultWorkflowHref,
}: {
  project: GameProject;
  metrics: HubMetric[];
  maxRisk: string;
  topOpportunity: string;
  keyInsight: string;
  defaultWorkflowHref: string;
}) {
  return (
    <Link href={defaultWorkflowHref} className="hub-core-panel ops-panel ops-focus-ring rounded-lg">
      <div className="hub-core-image">
        <Image
          src={project.heroImage}
          alt={`${project.name} 项目视觉图`}
          fill
          sizes="(max-width: 1280px) 100vw, 760px"
          priority
          className="object-cover"
        />
        <div className="hub-core-scanline" />
        <div className="hub-core-orbit" />
      </div>
      <div className="hub-core-overlay">
        <div className="flex flex-wrap items-center gap-2">
          <SemanticTag kind="category" value={project.lifecycle === "launched" ? "已上线" : "预发行"} active>
            {project.lifecycle === "launched" ? "已上线" : "预发行"}
          </SemanticTag>
          <DataSourceBadge sourceType={project.lifecycle === "launched" ? "real" : "mock"} />
        </div>
        <h2 className="mt-3 text-3xl font-semibold text-white md:text-5xl">{project.name}</h2>
        <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-200">{project.dataBoundaryNote}</p>
        <div className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
          {metrics.slice(0, 4).map((metric) => (
            <div key={metric.label} className={cn("hub-core-metric rounded-lg border p-3", toneClassName(metric.tone))}>
              <span className="text-[11px] text-slate-400">{metric.label}</span>
              <strong className="mt-1 block text-xl text-white">{metric.value}</strong>
            </div>
          ))}
        </div>
        <DecisionArchitecture project={project} />
        <div className="mt-4 grid gap-2 lg:grid-cols-3">
          <HeroLine label="最大风险" value={maxRisk} tone="rose" />
          <HeroLine label="最大机会" value={topOpportunity} tone="green" />
          <HeroLine label="关键洞察" value={keyInsight} tone="cyan" />
        </div>
      </div>
    </Link>
  );
}

function DecisionArchitecture({ project }: { project: GameProject }) {
  const isPreRelease = project.lifecycle === "pre_release";
  const inputs = isPreRelease ? ["外部信号", "项目节点", "媒体 / KOL", "未来接入"] : ["玩家反馈", "评论样本", "外部信号", "项目节点"];
  const outputs = isPreRelease ? ["Signal", "Brief", "Timeline", "Review"] : ["Issue", "Owner", "Brief", "Timeline", "Review"];

  return (
    <div className="decision-architecture" aria-label="Decision Core 数据流">
      <div className="decision-architecture-side">
        <p className="decision-architecture-label">Input Layer</p>
        {inputs.map((item) => (
          <span key={item}>{item}</span>
        ))}
      </div>
      <div className="decision-architecture-core">
        <div className="decision-flow-row">
          {["Sense", "Analyze", "Prioritize", "Decide"].map((item) => (
            <span key={item}>{item}</span>
          ))}
        </div>
        <strong>决策核心</strong>
        <small>Decision Core</small>
      </div>
      <div className="decision-architecture-side is-output">
        <p className="decision-architecture-label">Output Layer</p>
        {outputs.map((item) => (
          <span key={item}>{item}</span>
        ))}
      </div>
    </div>
  );
}

function HeroLine({ label, value, tone }: { label: string; value: string; tone: Tone }) {
  return (
    <div className={cn("hub-hero-line rounded-lg border p-3", toneClassName(tone))}>
      <p className="text-[11px] text-slate-500">{label}</p>
      <p className="mt-1 line-clamp-2 text-xs font-semibold leading-5 text-white">{value}</p>
    </div>
  );
}

function HubPanelFrame({
  panel,
  className,
  role,
  active,
  primary,
}: {
  panel: HubPanel;
  className: string;
  role: RoleView;
  active: boolean;
  primary: boolean;
}) {
  return (
    <article className={cn("hub-info-panel ops-panel rounded-lg p-3", toneClassName(panel.tone), active && "is-role-focus", primary && "is-role-primary", className)}>
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="ops-kicker text-[10px] uppercase">{panel.eyebrow}</p>
          <h3 className="mt-1 text-sm font-semibold text-white">{panel.title}</h3>
        </div>
        {active ? <SemanticTag kind="priority" value="高" active>{roleFocusLabel(role)}</SemanticTag> : null}
      </div>
      {panel.render()}
    </article>
  );
}

function buildPanels(
  model: ReturnType<typeof prepareCommandCenterModel>,
  timelineEvents: ProjectTimelineEvent[],
  curvePoints: ProjectTimelineCurvePoint[],
  role: RoleView,
): HubPanel[] {
  const projectId = model.activeProject.id;
  const kpis = buildKpiItems(model, role);
  const insights = buildInsights(model, role);
  const distribution = buildDistributionItems(model);
  const priorityMatrix = buildPriorityMatrixItems(model);

  return [
    {
      id: "kpi",
      workflow: "overview",
      eyebrow: "A · Live KPI",
      title: "关键 KPI",
      tone: "amber",
      render: () => <KpiPanel metrics={kpis} />,
    },
    {
      id: "insights",
      workflow: "issues",
      eyebrow: "B · Decision Intel",
      title: "关键洞察",
      tone: "rose",
      render: () => <InsightsPanel items={insights} />,
    },
    {
      id: "signals",
      workflow: "signals",
      eyebrow: "C · External Radar",
      title: "关键行业新闻 / 外部信号",
      tone: model.roleSignals.some((signal) => signal.risk_or_opportunity === "风险") ? "rose" : "purple",
      render: () => <SignalsPanel signals={model.roleSignals.slice(0, 3)} projectId={projectId} role={role} />,
    },
    {
      id: "priority-matrix",
      workflow: model.activeProject.lifecycle === "launched" ? "issues" : "signals",
      eyebrow: "D · Priority Matrix",
      title: model.activeProject.lifecycle === "launched" ? "风险优先级矩阵" : "信号优先级矩阵",
      tone: "cyan",
      render: () => (
        <ChartPanel
          title={model.activeProject.lifecycle === "launched" ? "影响 × 证据强度" : "相关度 × 风险 / 机会"}
          href={buildDrilldownHref(model.activeProject.lifecycle === "launched" ? "issues" : "signals", projectId, role, {
            focus: model.activeProject.lifecycle === "launched" ? "priority_matrix" : "signal_matrix",
          })}
        >
          <MiniPriorityMatrix items={priorityMatrix} />
        </ChartPanel>
      ),
    },
    {
      id: "distribution",
      workflow: model.activeProject.lifecycle === "launched" ? "issues" : "signals",
      eyebrow: "E · Distribution",
      title: model.activeProject.lifecycle === "launched" ? "主题 / 问题分布" : "外部信号类型分布",
      tone: "neutral",
      render: () => (
        <ChartPanel
          title={model.activeProject.lifecycle === "launched" ? "Top 主题评论量" : "信号类型数量"}
          href={buildDrilldownHref(model.activeProject.lifecycle === "launched" ? "issues" : "signals", projectId, role, {
            focus: "distribution",
          })}
        >
          <DistributionBars items={distribution} />
        </ChartPanel>
      ),
    },
    {
      id: "timeline",
      workflow: "review",
      eyebrow: "F · Timeline",
      title: "关键时间线",
      tone: "amber",
      render: () => <MiniTimeline events={timelineEvents.slice(-5)} projectId={projectId} role={role} />,
    },
    {
      id: "owners",
      workflow: "owners",
      eyebrow: "G · Ownership",
      title: "团队责任 / 工作流路由",
      tone: "amber",
      render: () => <OwnersPanel teams={model.ownerSummaries.slice(0, 5)} projectId={projectId} role={role} />,
    },
    {
      id: "publishing",
      workflow: "publishing",
      eyebrow: "H · Publishing",
      title: "发行与内容机会",
      tone: "green",
      render: () => <PublishingPanel items={model.briefs.slice(0, 3)} projectId={projectId} role={role} fallback={getTopOpportunity(model)} />,
    },
  ];
}

function KpiPanel({ metrics }: { metrics: HubMetric[] }) {
  return (
    <div className="hub-kpi-grid">
      {metrics.slice(0, 6).map((metric) => (
        <Link key={metric.label} href={metric.href} className={cn("ops-focus-ring hub-kpi-chip rounded-md border p-2", toneClassName(metric.tone))}>
          <span className="text-[11px] text-slate-400">{metric.label}</span>
          <strong className="mt-1 block text-lg text-white">{metric.value}</strong>
          <span className="mt-1 line-clamp-1 text-[10px] text-slate-500">{metric.note}</span>
        </Link>
      ))}
    </div>
  );
}

function InsightsPanel({ items }: { items: InsightItem[] }) {
  return (
    <div className="grid gap-2">
      {items.map((item) => (
        <Link key={item.fact} href={item.href} className={cn("ops-focus-ring hub-insight-item rounded-md border p-2", toneClassName(item.tone))}>
          <p className="text-xs font-semibold text-white">{item.fact}</p>
          <p className="mt-1 line-clamp-2 text-[11px] leading-4 text-slate-400">{item.judgment}</p>
          <p className="mt-1 text-[11px] font-semibold text-cyan-100">{item.action}</p>
        </Link>
      ))}
    </div>
  );
}

function SignalsPanel({
  signals,
  projectId,
  role,
}: {
  signals: ReturnType<typeof prepareCommandCenterModel>["roleSignals"];
  projectId: GameProjectId;
  role: RoleView;
}) {
  return (
    <div className="grid gap-2">
      {signals.length ? (
        signals.map((signal) => (
          <Link
            key={signal.signal_id}
            href={buildDrilldownHref("signals", projectId, role, {
              signal: signal.signal_id,
              focus: signal.risk_or_opportunity === "风险" ? "risk" : "opportunity",
            })}
            className="ops-focus-ring hub-signal-row rounded-md border border-slate-700/65 bg-slate-950/35 p-2 transition hover:border-cyan-300/50"
          >
            <div className="flex flex-wrap items-center gap-2">
              <SemanticTag kind="category" value={signal.signal_type}>{signal.signal_type}</SemanticTag>
              <SemanticTag kind="team" value={signal.related_team}>{signal.related_team}</SemanticTag>
              <DataSourceBadge sourceType={signal.sourceType} label={signal.data_source_type} className="text-[10px]" />
            </div>
            <p className="mt-2 line-clamp-2 text-xs font-semibold leading-5 text-white">{signal.title}</p>
          </Link>
        ))
      ) : (
        <p className="text-xs text-slate-500">当前角色暂无外部信号。</p>
      )}
    </div>
  );
}

function ChartPanel({ title, href, children }: { title: string; href: string; children: ReactNode }) {
  return (
    <Link href={href} className="ops-focus-ring block rounded-md border border-slate-700/65 bg-slate-950/30 p-3 transition hover:border-cyan-300/50">
      <p className="mb-2 text-xs font-semibold text-cyan-100">{title}</p>
      {children}
    </Link>
  );
}

function MiniSparkline({ items }: { items: Array<{ label: string; value: number; color: string }> }) {
  const max = Math.max(...items.map((item) => item.value), 1);
  const points = items.map((item, index) => {
    const x = items.length === 1 ? 190 : 18 + (index / (items.length - 1)) * 344;
    const y = 132 - (item.value / max) * 100;
    return { x, y, item };
  });

  return (
    <div>
      <svg className="h-[150px] w-full" viewBox="0 0 380 150" role="img" aria-label="趋势图">
        {[0, 1, 2].map((line) => (
          <line key={line} x1="14" x2="366" y1={34 + line * 42} y2={34 + line * 42} stroke="rgba(148,163,184,0.15)" />
        ))}
        <polyline
          fill="none"
          stroke="var(--ops-info)"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="3"
          points={points.map((point) => `${point.x},${point.y}`).join(" ")}
        />
        {points.map((point) => (
          <circle key={point.item.label} cx={point.x} cy={point.y} r="4" fill={point.item.color} stroke="var(--ops-text)" strokeWidth="1.5" />
        ))}
      </svg>
      <div className="mt-1 grid grid-cols-3 gap-1 text-[10px] text-slate-500">
        {items.slice(-3).map((item) => (
          <span key={item.label} className="truncate">{`${item.label} ${item.value.toLocaleString("zh-CN")}`}</span>
        ))}
      </div>
    </div>
  );
}

function MiniPriorityMatrix({
  items,
}: {
  items: Array<{ id: string; label: string; x: number; y: number; size: number; tone: Tone; note: string }>;
}) {
  return (
    <div>
      <svg className="h-[150px] w-full" viewBox="0 0 380 150" role="img" aria-label="优先级矩阵">
        <defs>
          <linearGradient id="matrixRiskZone" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stopColor="rgba(143,51,45,0.16)" />
            <stop offset="100%" stopColor="rgba(185,147,82,0.06)" />
          </linearGradient>
        </defs>
        <rect x="190" y="16" width="170" height="58" rx="8" fill="url(#matrixRiskZone)" stroke="rgba(143,51,45,0.22)" />
        <line x1="28" x2="360" y1="122" y2="122" stroke="rgba(149,138,120,0.18)" />
        <line x1="28" x2="28" y1="18" y2="122" stroke="rgba(149,138,120,0.18)" />
        <line x1="194" x2="194" y1="18" y2="122" stroke="rgba(185,147,82,0.16)" strokeDasharray="4 4" />
        <line x1="28" x2="360" y1="70" y2="70" stroke="rgba(185,147,82,0.16)" strokeDasharray="4 4" />
        <text x="30" y="142" fill="var(--ops-text-muted)" fontSize="10">证据 / 相关度</text>
        <text x="4" y="24" fill="var(--ops-text-muted)" fontSize="10" transform="rotate(-90 8 24)">影响</text>
        <text x="240" y="32" fill="var(--ops-primary)" fontSize="10">立即复核区</text>
        {items.map((item) => {
          const cx = 42 + (item.x / 3) * 304;
          const cy = 112 - (item.y / 3) * 88;

          return (
            <g key={item.id}>
              <circle
                cx={cx}
                cy={cy}
                r={Math.max(5, Math.min(13, 4 + item.size))}
                fill={matrixToneColor(item.tone)}
                stroke="var(--ops-text)"
                strokeWidth="1.5"
                opacity="0.92"
              />
              <text x={cx + 10} y={cy + 4} fill="var(--ops-text)" fontSize="10">
                {item.label.slice(0, 8)}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="mt-1 grid gap-1 text-[10px] text-slate-500">
        {items.slice(0, 2).map((item) => (
          <span key={item.id} className="truncate">{`${item.label}：${item.note}`}</span>
        ))}
      </div>
    </div>
  );
}

function DistributionBars({ items }: { items: Array<{ label: string; value: number; tone: Tone }> }) {
  const max = Math.max(...items.map((item) => item.value), 1);

  return (
    <div className="grid gap-2">
      {items.slice(0, 5).map((item) => (
        <div key={item.label} className="grid grid-cols-[minmax(74px,0.42fr)_1fr_auto] items-center gap-2 text-[11px]">
          <span className="truncate text-slate-400">{item.label}</span>
          <span className="h-2 overflow-hidden rounded-full bg-slate-800">
            <span className={cn("block h-full rounded-full", barToneClassName(item.tone))} style={{ width: `${Math.max(6, (item.value / max) * 100)}%` }} />
          </span>
          <strong className="text-slate-100">{item.value.toLocaleString("zh-CN")}</strong>
        </div>
      ))}
    </div>
  );
}

function MiniTimeline({
  events,
  projectId,
  role,
}: {
  events: ProjectTimelineEvent[];
  projectId: GameProjectId;
  role: RoleView;
}) {
  return (
    <Link
      href={buildDrilldownHref("review", projectId, role, { focus: "timeline" })}
      className="ops-focus-ring hub-mini-timeline block rounded-md border border-slate-700/65 bg-slate-950/30 p-3 transition hover:border-cyan-300/50"
    >
      <ol>
        {events.map((event) => (
          <li key={event.id}>
            <span className={cn("hub-mini-timeline-dot", event.sourceType === "Mock" ? "is-mock" : event.sourceType === "Dataset Derived" ? "is-derived" : "is-public")} />
            <span className="font-mono text-[10px] text-cyan-100">{event.date}</span>
            <p className="line-clamp-1 text-xs font-semibold text-white">{event.title}</p>
          </li>
        ))}
      </ol>
    </Link>
  );
}

function OwnersPanel({
  teams,
  projectId,
  role,
}: {
  teams: ReturnType<typeof prepareCommandCenterModel>["ownerSummaries"];
  projectId: GameProjectId;
  role: RoleView;
}) {
  return (
    <div className="grid gap-2">
      {teams.length ? (
        teams.map((team) => (
          <Link
            key={team.team}
            href={buildDrilldownHref("owners", projectId, role, { team: team.team, focus: team.highRiskCount > 0 ? "blocked" : "owner" })}
            className="ops-focus-ring grid grid-cols-[1fr_auto_auto] items-center gap-2 rounded-md border border-slate-700/65 bg-slate-950/35 p-2 text-xs transition hover:border-cyan-300/50"
          >
            <span className="font-semibold text-white">{team.team}</span>
            <span className="text-slate-400">{`待验证 ${team.pendingCount}`}</span>
            <SemanticTag kind="priority" value={team.highRiskCount > 0 ? "高" : "低"}>
              {team.highRiskCount > 0 ? `高风险 ${team.highRiskCount}` : "正常"}
            </SemanticTag>
          </Link>
        ))
      ) : (
        <p className="text-xs text-slate-500">当前项目暂无真实团队工单，预发行项目仅保留工作流示意。</p>
      )}
    </div>
  );
}

function PublishingPanel({
  items,
  projectId,
  role,
  fallback,
}: {
  items: ReturnType<typeof prepareCommandCenterModel>["briefs"];
  projectId: GameProjectId;
  role: RoleView;
  fallback: string;
}) {
  const visibleItems = items.length
    ? items
    : [
        {
          id: "fallback-opportunity",
          type: "传播机会",
          topic: fallback,
          owner: "发行" as const,
          nextAction: "建议进入发行工作流复核。",
        },
      ];

  return (
    <div className="grid gap-2">
      {visibleItems.slice(0, 3).map((item) => (
        <Link
          key={item.id}
          href={buildDrilldownHref("publishing", projectId, role, { focus: "opportunity", brief: item.id })}
          className="ops-focus-ring rounded-md border border-slate-700/65 bg-slate-950/35 p-2 transition hover:border-cyan-300/50"
        >
          <div className="flex flex-wrap items-center gap-2">
            <SemanticTag kind="action" value={item.type}>{item.type}</SemanticTag>
            <SemanticTag kind="team" value={item.owner}>{item.owner}</SemanticTag>
          </div>
          <p className="mt-2 line-clamp-2 text-xs font-semibold leading-5 text-white">{item.topic}</p>
        </Link>
      ))}
    </div>
  );
}

function WorkflowHubStrip({
  projectId,
  role,
  priority,
}: {
  projectId: GameProjectId;
  role: RoleView;
  priority: WorkflowId[];
}) {
  const workflows: Array<{ id: WorkflowId; title: string; label: string; tone: Tone; focus: string }> = [
    { id: "signals", title: "信号中心", label: "聚合与分析外部信号", tone: "green", focus: "external_radar" },
    { id: "issues", title: "问题管理", label: "跟踪与解决项目问题", tone: "rose", focus: "priority_high" },
    { id: "owners", title: "任务中心", label: "分配与跟踪责任进度", tone: "amber", focus: "owner" },
    { id: "publishing", title: "发布与内容", label: "管理发布与内容流程", tone: "cyan", focus: "opportunity" },
    { id: "review", title: "评审中心", label: "评审与反馈管理", tone: "purple", focus: "timeline" },
  ];

  return (
    <section className="workflow-hub-strip rounded-lg" aria-label="Workflow Hub">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="ops-kicker text-[11px] uppercase">Workflow Hub</p>
          <h2 className="text-base font-semibold text-white">工作流入口</h2>
        </div>
        <SemanticTag kind="category" value="V3 · Command Hub" active>
          信息 Drill-down
        </SemanticTag>
      </div>
      <div className="workflow-hub-grid">
        {workflows.map((workflow) => (
          <Link
            key={workflow.id}
            href={buildDrilldownHref(workflow.id, projectId, role, { focus: workflow.focus })}
            className={cn("ops-focus-ring workflow-entry-card rounded-lg", toneClassName(workflow.tone), priority.includes(workflow.id) && "is-priority")}
          >
            <span className="text-[11px] uppercase tracking-[0.16em] text-slate-400">{workflowRouteById[workflow.id].shortTitle}</span>
            <strong>{workflow.title}</strong>
            <p>{workflow.label}</p>
            <span className="workflow-entry-cta">进入工作流</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

function buildKpiItems(model: ReturnType<typeof prepareCommandCenterModel>, role: RoleView): HubMetric[] {
  const projectId = model.activeProject.id;
  const project = model.activeProject;
  const highImpact = model.roleIssues.filter((issue) => isRiskIssue(issue) && issue.impactLevel === "高").length;
  const pending = model.roleIssues.filter((issue) => issue.status === "待验证").length;
  const opportunities = model.roleSignals.filter((signal) => signal.risk_or_opportunity === "机会").length;
  const risks = model.roleSignals.filter((signal) => signal.risk_or_opportunity === "风险").length;

  if (project.lifecycle === "pre_release") {
    return [
      metric("外部信号数", model.roleSignals.length.toLocaleString("zh-CN"), "Mock 外部环境扫描", "signals", projectId, role, { focus: "mock_signal" }, "purple"),
      metric("传播机会数", opportunities.toLocaleString("zh-CN"), "Mock / 外部信号标注", "publishing", projectId, role, { focus: "opportunity" }, "green"),
      metric("媒体 / KOL", model.roleSignals.filter((signal) => signal.signal_type.includes("KOL") || signal.signal_type.includes("媒体")).length.toLocaleString("zh-CN"), "预发行内容准备", "signals", projectId, role, { focus: "kol" }, "cyan"),
      metric("文化风险", risks.toLocaleString("zh-CN"), "建议验证 / 建议复核", "issues", projectId, role, { focus: "culture_risk" }, "rose"),
      metric("未来接入", project.disabledModules.length.toLocaleString("zh-CN"), "Steam 评论等未启用", "data", projectId, role, { focus: "future_inputs" }, "amber"),
    ];
  }

  return [
    metric("有效评论数", findMetric(model, "valid-reviews"), "真实 Steam 评论样本", "overview", projectId, role, { focus: "sample_scope" }, "cyan"),
    metric("推荐率", findMetric(model, "recommend-rate"), "真实样本直接统计", "overview", projectId, role, { focus: "recommend_rate" }, "green"),
    metric("不推荐评论", findMetric(model, "not-recommended"), "负向 / 不推荐信号", "issues", projectId, role, { focus: "negative" }, "rose"),
    metric("高优先级问题", highImpact.toLocaleString("zh-CN"), "规则推导影响等级", "issues", projectId, role, { priority: "high", focus: "priority_high" }, "amber"),
    metric("待验证问题", pending.toLocaleString("zh-CN"), "Mock 流程状态", "issues", projectId, role, { status: "pending", focus: "status_pending" }, "purple"),
    metric("待复盘问题", model.reviewOutput.versionVerificationIssues.length.toLocaleString("zh-CN"), "进入版本复盘", "review", projectId, role, { focus: "pending" }, "green"),
  ];
}

function metric(
  label: string,
  value: string,
  note: string,
  workflow: WorkflowId,
  projectId: GameProjectId,
  role: RoleView,
  params: Record<string, string>,
  tone: Tone,
): HubMetric {
  return {
    label,
    value,
    note,
    href: buildDrilldownHref(workflow, projectId, role, params),
    tone,
  };
}

function buildCoreMetrics(model: ReturnType<typeof prepareCommandCenterModel>, role: RoleView): HubMetric[] {
  return buildKpiItems(model, role).slice(0, 4);
}

function buildInsights(model: ReturnType<typeof prepareCommandCenterModel>, role: RoleView): InsightItem[] {
  const projectId = model.activeProject.id;
  const topIssue = getMeaningfulRiskIssue(model);
  const topOwner = model.ownerSummaries[0];
  const riskSignal = model.roleSignals.find((signal) => signal.risk_or_opportunity === "风险");
  const opportunity = model.roleSignals.find((signal) => signal.risk_or_opportunity === "机会");
  const fallbackTopic = getMeaningfulTopic(model);

  if (model.activeProject.lifecycle === "pre_release") {
    return [
      {
        fact: "预发行项目未启用评论工单",
        judgment: "不展示推荐率、时长、玩家负评，避免混用悟空样本。",
        action: "进入数据资产确认边界",
        href: buildDrilldownHref("data", projectId, role, { focus: "pre_release_boundary" }),
        tone: "cyan",
      },
      {
        fact: riskSignal?.title ?? "文化理解风险待验证",
        judgment: "当前适合先做媒体口径、FAQ 和本地化预研。",
        action: "进入外部信号工作流",
        href: buildDrilldownHref("signals", projectId, role, { focus: "risk" }),
        tone: "rose",
      },
      {
        fact: opportunity?.title ?? "传播机会需要沉淀",
        judgment: "可优先准备 KOL / 媒体 Brief 与视觉资产解读。",
        action: "进入发行工作流",
        href: buildDrilldownHref("publishing", projectId, role, { focus: "opportunity" }),
        tone: "green",
      },
    ];
  }

  return [
    {
      fact: topIssue ? formatIssueTitle(topIssue) : `${fallbackTopic} 需要复核`,
      judgment: topIssue
        ? "建议先确认证据强度，再分派责任团队。"
        : "当前避免展示泛化的其他反馈，优先回看可归因主题。",
      action: "进入问题工作流",
      href: buildDrilldownHref("issues", projectId, role, { priority: "high", focus: "priority_high" }),
      tone: "rose",
    },
    {
      fact: topOwner ? `${topOwner.team} 当前责任权重最高` : "团队责任待确认",
      judgment: topOwner?.suggestedAction ?? "建议从责任视图复核团队协作路径。",
      action: "进入团队责任",
      href: buildDrilldownHref("owners", projectId, role, { team: topOwner?.team ?? "", focus: "blocked" }),
      tone: "amber",
    },
    {
      fact: opportunity?.title ?? "正向内容可沉淀为发行素材",
      judgment: "建议复核语境后生成 FAQ、Brief 或 KOL 选题。",
      action: "进入发行内容",
      href: buildDrilldownHref("publishing", projectId, role, { focus: "opportunity" }),
      tone: "green",
    },
  ];
}

function buildPriorityMatrixItems(
  model: ReturnType<typeof prepareCommandCenterModel>,
): Array<{ id: string; label: string; x: number; y: number; size: number; tone: Tone; note: string }> {
  if (model.activeProject.lifecycle === "pre_release") {
    return model.roleSignals.slice(0, 5).map((signal, index) => ({
      id: signal.signal_id,
      label: signal.signal_type.replace(" / ", "/"),
      x: signal.relevance === "高" ? 3 : signal.relevance === "中" ? 2 : 1,
      y: signal.risk_or_opportunity === "风险" ? 3 : signal.risk_or_opportunity === "机会" ? 2.2 : 1.4,
      size: 5 + index,
      tone: (signal.risk_or_opportunity === "风险" ? "rose" : signal.risk_or_opportunity === "机会" ? "green" : "purple") as Tone,
      note: signal.risk_or_opportunity,
    }));
  }

  const riskIssues = model.roleIssues.filter(isRiskIssue);
  const sourceIssues = riskIssues.length ? riskIssues : model.roleIssues;

  return sourceIssues.slice(0, 5).map((issue) => ({
    id: issue.id,
    label: normalizeTopicLabel(issue.topic),
    x: levelValue(issue.evidenceStrength),
    y: levelValue(issue.impactLevel),
    size: Math.min(9, Math.max(4, Math.log10(issue.reviewCount + 1) * 4)),
    tone: issue.impactLevel === "高" ? "rose" : issue.evidenceStrength === "高" ? "amber" : "cyan",
    note: `${issue.reviewCount.toLocaleString("zh-CN")} 条 / ${issue.owner}`,
  }));
}

function buildDistributionItems(model: ReturnType<typeof prepareCommandCenterModel>): Array<{ label: string; value: number; tone: Tone }> {
  if (model.activeProject.lifecycle === "pre_release") {
    const counts = new Map<string, number>();
    model.roleSignals.forEach((signal) => counts.set(signal.signal_type, (counts.get(signal.signal_type) ?? 0) + 1));
    return Array.from(counts.entries())
      .map(([label, value]) => ({ label, value, tone: label.includes("KOL") ? "purple" : label.includes("媒体") ? "cyan" : "amber" as Tone }))
      .sort((a, b) => b.value - a.value);
  }

  return model.topicDistribution.slice(0, 5).map((topic) => ({
    label: topic.topic,
    value: topic.reviewCount,
    tone: topic.notRecommendedReviews > topic.recommendedReviews ? "rose" : "cyan",
  }));
}

function findMetric(model: ReturnType<typeof prepareCommandCenterModel>, metricId: string) {
  const metric = [...model.situationOverview.dataMetrics, ...model.situationOverview.actionMetrics].find((item) => item.id === metricId);
  return metric?.value ?? "--";
}

function getMaxRisk(model: ReturnType<typeof prepareCommandCenterModel>) {
  if (model.activeProject.lifecycle === "pre_release") {
    return model.roleSignals.find((signal) => signal.risk_or_opportunity === "风险")?.title ?? "预发行风险待验证";
  }

  const issue = getMeaningfulRiskIssue(model);
  return issue ? formatIssueTitle(issue) : `${getMeaningfulTopic(model)} 存在负向反馈，建议进入问题工作流复核。`;
}

function getTopOpportunity(model: ReturnType<typeof prepareCommandCenterModel>) {
  return (
    model.roleSignals.find((signal) => signal.risk_or_opportunity === "机会")?.title ??
    model.briefs[0]?.topic ??
    "当前暂无明确传播机会。"
  );
}

function getKeyInsight(model: ReturnType<typeof prepareCommandCenterModel>) {
  if (model.activeProject.lifecycle === "pre_release") {
    return "预发行阶段优先看外部信号、传播机会和未来数据接入。";
  }

  const issue = getMeaningfulRiskIssue(model);
  if (issue) {
    return `${issue.issue_id}：${normalizeTopicLabel(issue.topic)} 建议复核`;
  }

  return `${getMeaningfulTopic(model)} 建议复核，不展示泛化其他反馈。`;
}

function getMeaningfulRiskIssue(model: ReturnType<typeof prepareCommandCenterModel>): Issue | undefined {
  const riskIssues = model.roleIssues
    .filter(isRiskIssue)
    .filter((issue) => !isGenericTopic(issue.topic))
    .sort((a, b) => levelValue(b.impactLevel) - levelValue(a.impactLevel) || b.reviewCount - a.reviewCount);

  return riskIssues[0] ?? model.roleIssues.filter(isRiskIssue).sort((a, b) => levelValue(b.impactLevel) - levelValue(a.impactLevel))[0];
}

function getMeaningfulTopic(model: ReturnType<typeof prepareCommandCenterModel>) {
  return model.topicDistribution.find((topic) => topic.topic !== "其他反馈")?.topic ?? "可归因体验主题";
}

function isRiskIssue(issue: Issue) {
  return (
    issue.type !== "传播机会" &&
    issue.type !== "内容素材机会" &&
    !issue.riskTags.includes("传播机会") &&
    !issue.riskTags.includes("内容机会")
  );
}

function formatIssueTitle(issue: Issue) {
  const topic = normalizeTopicLabel(issue.topic);
  const title = issue.title.replace(/^其他反馈反馈/, "其他反馈").replace(/^其他反馈/, topic);
  return title.includes(topic) ? title : `${topic}：${title}`;
}

function isGenericTopic(topic: string) {
  return topic === "其他反馈";
}

function normalizeTopicLabel(topic: string) {
  return topic === "其他反馈" ? "可归因体验主题" : topic;
}

function levelValue(level: string) {
  if (level === "高") {
    return 3;
  }

  if (level === "中") {
    return 2;
  }

  return 1;
}

function roleFocusLabel(role: RoleView) {
  return role === "全部视角" ? "全局重点" : `${role}重点`;
}

function matrixToneColor(tone: Tone) {
  const colors: Record<Tone, string> = {
    cyan: "#6f8f91",
    green: "#4f9b78",
    amber: "#b58a43",
    rose: "#9a3a32",
    purple: "#7b6686",
    neutral: "#7d776c",
  };

  return colors[tone];
}

function buildDrilldownHref(
  workflow: WorkflowId,
  projectId: GameProjectId,
  role: RoleView,
  params: Record<string, string | undefined>,
) {
  const query = new URLSearchParams({
    project: projectId,
    role,
  });

  Object.entries(params).forEach(([key, value]) => {
    if (value) {
      query.set(key, value);
    }
  });

  return `${workflowRouteById[workflow].path}?${query.toString()}`;
}

function toneClassName(tone: Tone) {
  const classNames: Record<Tone, string> = {
    cyan: "hub-tone-cyan",
    green: "hub-tone-green",
    amber: "hub-tone-amber",
    rose: "hub-tone-rose",
    purple: "hub-tone-purple",
    neutral: "hub-tone-neutral",
  };

  return classNames[tone];
}

function barToneClassName(tone: Tone) {
  const classNames: Record<Tone, string> = {
    cyan: "bg-cyan-300",
    green: "bg-emerald-300",
    amber: "bg-amber-300",
    rose: "bg-rose-400",
    purple: "bg-purple-400",
    neutral: "bg-slate-400",
  };

  return classNames[tone];
}
