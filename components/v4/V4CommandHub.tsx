"use client";

import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  LineChart,
  ReferenceArea,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from "recharts";
import {
  buildV4Projects,
  v4WukongSampleProvenance,
  v4LegendItems,
  v4NavItems,
  v4ProjectOptions,
  v4SourceTone,
  v4TagLabels,
  v4TimeRangeOptions,
} from "@/lib/config/v4CommandHub";
import { getV4Tag } from "@/lib/config/tags";
import { isIssueWorkflowDisabled, resolveIssueWorkflow } from "@/lib/config/issueWorkflowMap";
import { routeForWorkflow, workflowLabels } from "@/lib/config/workflowRoutes";
import { quadrantDrilldownRoutes, resolveKpiRoute, resolveReportRoute } from "@/lib/config/drilldownRoutes";
import { getPlayerSegmentMeta, playerSegmentMeta, playerSegmentOrder } from "@/lib/config/playerSegments";
import { cn } from "@/lib/utils";
import type {
  V4ActionItem,
  V4ChecklistItem,
  V4DisplayMode,
  V4DistributionPoint,
  V4ExternalSignal,
  V4FeedbackItem,
  V4Issue,
  V4IssueStatus,
  V4Kpi,
  V4NavItem,
  V4NavKey,
  V4Owner,
  V4Quadrant,
  V4ReportItem,
  V4OwnerStatus,
  V4Option,
  V4PlayerSegmentId,
  V4Priority,
  V4ProjectConfig,
  V4ProjectId,
  PlayerSegmentPoint,
  V4Severity,
  V4SourceType,
  V4TagDefinition,
  V4TimelineItem,
  V4Tone,
  V4Workflow,
  V4WukongDataSeed,
} from "@/types/v4";
import { GlassCard, IconButton, MiniSparkline, SelectControl, StatusChip } from "@/components/v4/V4Ui";
import { V4Icon } from "@/components/v4/V4Icon";

type V4CssVars = CSSProperties & Record<"--v4-accent" | "--v4-accent-hover" | "--v4-accent-soft" | "--v4-accent-border" | "--v4-secondary" | "--v4-chart-primary" | "--v4-chart-secondary" | "--v4-chart-danger" | "--v4-project-glow", string>;

type V4CommandHubProps = {
  wukongSeed?: V4WukongDataSeed;
};

function readStoredDisplayMode(): V4DisplayMode {
  if (typeof window === "undefined") return "dark";
  try {
    const storedMode = window.localStorage?.getItem("ops-display-mode");
    return storedMode === "light" || storedMode === "dark" ? storedMode : "dark";
  } catch {
    return "dark";
  }
}

export function V4CommandHub({ wukongSeed }: V4CommandHubProps) {
  const projects = useMemo(() => buildV4Projects(wukongSeed), [wukongSeed]);
  const [projectId, setProjectId] = useState<V4ProjectId>("wukong");
  const project = projects[projectId];
  const [displayMode, setDisplayMode] = useState<V4DisplayMode>("dark");
  const [activeView, setActiveView] = useState<V4NavKey>("dashboard");
  const [roleView, setRoleView] = useState("all");
  const [timeRange, setTimeRange] = useState("week");
  const [phase, setPhase] = useState(project.phaseOptions[0]?.value ?? "");
  const [selectedKpi, setSelectedKpi] = useState(project.kpis[0]?.key ?? "");
  const [selectedTimeline, setSelectedTimeline] = useState(getDefaultTimelineId(project));
  const [selectedIssue, setSelectedIssue] = useState(project.issues[0]?.id ?? "");
  const [selectedOwner, setSelectedOwner] = useState(project.owners[0]?.id ?? "");
  const [selectedAction, setSelectedAction] = useState(project.actions[0]?.id ?? "");
  const [selectedSegment, setSelectedSegment] = useState<"全部" | V4PlayerSegmentId>("全部");
  const [updatedAt, setUpdatedAt] = useState(wukongSeed?.updatedAt ?? "5 分钟前");

  useEffect(() => {
    const storedMode = readStoredDisplayMode();
    if (storedMode === "light") window.setTimeout(() => setDisplayMode("light"), 0);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = displayMode;
    document.documentElement.dataset.opsMode = displayMode;
    document.documentElement.dataset.v4Mode = displayMode;
    document.documentElement.dataset.v4Project = project.id;
    try {
      window.localStorage?.setItem("ops-display-mode", displayMode);
    } catch {
      // Dataset state is enough for preview environments.
    }
  }, [displayMode, project.id]);

  const goToView = (view: V4NavKey) => {
    setActiveView(view);
  };

  const selectIssueWithRelatedAction = (issueId?: string) => {
    if (!issueId) return;
    const issue = project.issues.find((item) => item.id === issueId);
    if (!issue) return;
    setSelectedIssue(issue.id);
    const relatedAction = project.actions.find((item) =>
      item.id === issue.relatedActionId ||
      item.relatedIssueId === issue.id ||
      item.sourceIssueId === issue.id,
    );
    if (relatedAction) setSelectedAction(relatedAction.id);
  };

  const handleIssueOpen = (issueId?: string) => {
    selectIssueWithRelatedAction(issueId);
    goToView("issues");
  };

  const handleIssueSelect = (issueId: string) => {
    selectIssueWithRelatedAction(issueId);
  };

  const handleRoleViewChange = (nextRoleView: string) => {
    setRoleView(nextRoleView);
    const roleOwner = project.owners.find((owner) => owner.id === nextRoleView);
    if (roleOwner) setSelectedOwner(roleOwner.id);
  };

  const handleProjectChange = (nextProjectId: V4ProjectId) => {
    const nextProject = projects[nextProjectId];
    setProjectId(nextProjectId);
    setPhase(nextProject.phaseOptions[0]?.value ?? "");
    setSelectedKpi(nextProject.kpis[0]?.key ?? "");
    setSelectedTimeline(getDefaultTimelineId(nextProject));
    setSelectedIssue(nextProject.issues[0]?.id ?? "");
    setSelectedOwner(nextProject.owners[0]?.id ?? "");
    setSelectedAction(nextProject.actions[0]?.id ?? "");
    setSelectedSegment("全部");
    setRoleView("all");
    if (activeView === "feedback" && nextProject.disabledModules.feedback) {
      setActiveView("dashboard");
    }
  };

  const handleActionOpen = (actionId?: string) => {
    if (actionId) {
      setSelectedAction(actionId);
      const action = project.actions.find((item) => item.id === actionId);
      const relatedIssue = action ? project.issues.find((item) =>
        item.id === action.relatedIssueId ||
        item.id === action.sourceIssueId ||
        item.relatedActionId === action.id,
      ) : undefined;
      if (relatedIssue) setSelectedIssue(relatedIssue.id);
    }
    goToView("issues");
  };

  const handleSegmentOpen = (segmentId: V4PlayerSegmentId, target: V4NavKey = "feedback") => {
    setSelectedSegment(segmentId);
    goToView(project.disabledModules.feedback && target === "feedback" ? "settings" : target);
  };

  const shellStyle = useMemo<V4CssVars>(() => ({
    "--v4-accent": project.theme.accent,
    "--v4-accent-hover": project.theme.accentHover,
    "--v4-accent-soft": project.theme.accentSoft,
    "--v4-accent-border": project.theme.accentBorder,
    "--v4-secondary": project.theme.secondary,
    "--v4-chart-primary": project.theme.chartPrimary,
    "--v4-chart-secondary": project.theme.chartSecondary,
    "--v4-chart-danger": project.theme.chartDanger,
    "--v4-project-glow": project.theme.projectGlow,
  }), [project]);

  const selectedIssueItem = project.issues.find((issue) => issue.id === selectedIssue) ?? project.issues[0];
  const selectedOwnerItem = project.owners.find((owner) => owner.id === selectedOwner) ?? project.owners[0];
  const selectedRoleOwner = roleView === "all" ? undefined : project.owners.find((owner) => owner.id === roleView);

  return (
    <div className="v4-shell" style={shellStyle}>
      <Sidebar project={project} activeView={activeView} onSelect={goToView} />
      <main className={cn("v4-main", activeView !== "dashboard" && "v4-main-workspace")} aria-label="V4 Command Hub">
        <TopBar
          project={project}
          projectId={projectId}
          displayMode={displayMode}
          phase={phase}
          roleView={roleView}
          selectedRoleOwner={selectedRoleOwner}
          timeRange={timeRange}
          onProjectChange={handleProjectChange}
          onDisplayModeChange={setDisplayMode}
          onPhaseChange={setPhase}
          onTimeRangeChange={setTimeRange}
          onRoleViewChange={handleRoleViewChange}
          onSettingsOpen={() => goToView("settings")}
        />
        {activeView === "dashboard" ? (
          <KpiRow project={project} selectedKpi={selectedKpi} onSelect={(kpi) => {
            const route = resolveKpiRoute(kpi.key, project);
            if (project.disabledModules[route]) return;
            setSelectedKpi(kpi.key);
            if (route === "issues") {
              handleIssueOpen(buildProjectOverviewFocus(project).riskIssueId);
              return;
            }
            goToView(route);
          }} />
        ) : null}
        {activeView === "dashboard" ? (
          <DashboardGrid
            project={project}
            timeRange={timeRange}
            selectedTimeline={selectedTimeline}
            selectedIssue={selectedIssue}
            selectedOwner={selectedOwner}
            selectedIssueItem={selectedIssueItem}
            selectedOwnerItem={selectedOwnerItem}
            activeRoleOwner={selectedRoleOwner}
            selectedSegment={selectedSegment}
            onViewChange={goToView}
            onIssueOpen={handleIssueOpen}
            onSegmentOpen={handleSegmentOpen}
            onTimelineSelect={setSelectedTimeline}
            onIssueSelect={handleIssueSelect}
            onOwnerSelect={setSelectedOwner}
            onActionOpen={handleActionOpen}
          />
        ) : (
          <WorkspacePage
            activeView={activeView}
            project={project}
            selectedIssue={selectedIssueItem}
            selectedOwner={selectedOwnerItem}
            selectedActionId={selectedAction}
            activeRoleOwner={selectedRoleOwner}
            selectedSegment={selectedSegment}
            onViewChange={goToView}
            onIssueOpen={handleIssueOpen}
            onActionOpen={handleActionOpen}
            onSegmentOpen={handleSegmentOpen}
            onSegmentSelect={setSelectedSegment}
            onIssueSelect={handleIssueSelect}
            onOwnerSelect={setSelectedOwner}
            onTimelineSelect={setSelectedTimeline}
          />
        )}
        <FooterLegend project={project} updatedAt={updatedAt} onRefresh={() => setUpdatedAt("刚刚更新")} />
      </main>
    </div>
  );
}

function Sidebar({ project, activeView, onSelect }: { project: V4ProjectConfig; activeView: V4NavKey; onSelect: (view: V4NavKey) => void }) {
  const primaryNavKeys: V4NavKey[] = ["dashboard", "signals", "analytics", "report", "issues", "content", "owners", "release", "settings"];

  return (
    <aside className="v4-sidebar" aria-label="V4 Navigation">
      <div className="v4-sidebar-brand">
        <span className="v4-brand-mark">GS</span>
        <div>
          <strong>游戏科学</strong>
          <small>Game Science</small>
        </div>
      </div>
      <nav className="v4-sidebar-nav">
        {primaryNavKeys.map((key) => v4NavItems.find((item) => item.key === key)).filter((item): item is V4NavItem => Boolean(item)).map((item) => {
          const disabledReason = item.disabled?.(project);
          const badge = item.badge?.(project);
          return (
            <button key={item.key} type="button" className={cn("v4-nav-item", activeView === item.key && "is-active", disabledReason && "is-disabled")} onClick={() => !disabledReason && onSelect(item.key)} disabled={Boolean(disabledReason)} title={disabledReason ?? `${item.title} / ${item.subtitle}`}>
              <V4Icon name={item.icon} className="v4-icon" />
              <span className="v4-nav-text"><strong>{item.title}</strong><small>{item.subtitle}</small></span>
              {badge ? <span className="v4-nav-badge">{badge}</span> : null}
            </button>
          );
        })}
      </nav>
      <div className="v4-sidebar-footer">
        <StatusChip tone={project.id === "wukong" ? "jade" : "red"}>{project.phaseCn}</StatusChip>
        <p title={project.boundaryNote}>{project.boundaryNote}</p>
      </div>
    </aside>
  );
}

function TopBar({ project, projectId, displayMode, phase, roleView, selectedRoleOwner, timeRange, onProjectChange, onDisplayModeChange, onPhaseChange, onRoleViewChange, onTimeRangeChange, onSettingsOpen }: { project: V4ProjectConfig; projectId: V4ProjectId; displayMode: V4DisplayMode; phase: string; roleView: string; selectedRoleOwner?: V4Owner; timeRange: string; onProjectChange: (projectId: V4ProjectId) => void; onDisplayModeChange: (mode: V4DisplayMode) => void; onPhaseChange: (phase: string) => void; onRoleViewChange: (roleView: string) => void; onTimeRangeChange: (range: string) => void; onSettingsOpen: () => void }) {
  const roleOptions = buildRoleViewOptions(project);
  const roleLabel = selectedRoleOwner?.role ?? "全局管理";
  const roleTitle = rolePermissionSummary(selectedRoleOwner, project);
  return (
    <header className="v4-topbar">
      <div className="v4-topbar-title">
        <h1>内部数据中台Demo</h1>
        <p>Game Company Enterprise Data Platform</p>
      </div>
      <div className="v4-topbar-controls">
        <SelectControl label="项目 / 游戏" subtitle={project.displayName} value={projectId} onChange={(event) => onProjectChange(event.target.value as V4ProjectId)} options={v4ProjectOptions} />
        <SelectControl label="团队视角" subtitle={roleLabel} value={roleView} onChange={(event) => onRoleViewChange(event.target.value)} options={roleOptions} />
        <SelectControl label="时间范围" subtitle="Time Range" value={timeRange} onChange={(event) => onTimeRangeChange(event.target.value)} options={v4TimeRangeOptions} />
        <SelectControl label="阶段" subtitle={project.phase} value={phase} onChange={(event) => onPhaseChange(event.target.value)} options={project.phaseOptions} />
      </div>
      <div className="v4-topbar-actions">
        <IconButton icon="search" label="搜索" />
        <IconButton icon="bell" label="通知" badge="3" />
        <IconButton icon="settings" label="设置" onClick={onSettingsOpen} />
        <button type="button" className="v4-admin-button" title={roleTitle}><span>{selectedRoleOwner?.role.slice(0, 1) ?? "A"}</span><strong>{selectedRoleOwner?.role ?? "全局"}</strong></button>
        <div className="v4-theme-toggle" aria-label="Dark / Light">
          <button type="button" className={displayMode === "dark" ? "is-active" : ""} onClick={() => onDisplayModeChange("dark")} title="深色"><V4Icon name="moon" className="v4-icon" /></button>
          <button type="button" className={displayMode === "light" ? "is-active" : ""} onClick={() => onDisplayModeChange("light")} title="浅色"><V4Icon name="sun" className="v4-icon" /></button>
        </div>
      </div>
    </header>
  );
}

function KpiRow({ project, selectedKpi, onSelect }: { project: V4ProjectConfig; selectedKpi: string; onSelect: (kpi: V4Kpi) => void }) {
  return (
    <section className="v4-kpi-row" aria-label="KPI Row">
      {project.kpis.map((kpi) => (
        <button key={kpi.key} type="button" className={cn("v4-kpi-card", selectedKpi === kpi.key && "is-selected", `v4-tone-${kpi.tone}`)} onClick={() => onSelect(kpi)} title={kpi.tooltip}>
          <span className="v4-kpi-icon"><V4Icon name={kpiIcon(kpi.key)} className="v4-icon" /></span>
          <span className="v4-kpi-copy"><strong>{kpi.title}</strong><small>{kpi.subtitle}</small></span>
          <span className="v4-kpi-value">{kpi.value}</span>
          <span className="v4-kpi-meta"><StatusChip tone={kpi.tone}>{kpi.change}</StatusChip><StatusChip source={kpi.source} /></span>
          <MiniSparkline data={kpi.sparkline} tone={kpi.tone} gauge={kpi.chart === "gauge"} value={Number.parseInt(kpi.value, 10)} />
        </button>
      ))}
    </section>
  );
}

function DashboardGrid({ project, timeRange, selectedTimeline, selectedIssue, selectedOwner, selectedIssueItem, selectedOwnerItem, activeRoleOwner, selectedSegment, onViewChange, onIssueOpen, onActionOpen, onSegmentOpen, onTimelineSelect, onIssueSelect, onOwnerSelect }: { project: V4ProjectConfig; timeRange: string; selectedTimeline: string; selectedIssue: string; selectedOwner: string; selectedIssueItem: V4Issue; selectedOwnerItem: V4Owner; activeRoleOwner?: V4Owner; selectedSegment: "全部" | V4PlayerSegmentId; onViewChange: (view: V4NavKey) => void; onIssueOpen: (issueId?: string) => void; onActionOpen: (actionId?: string) => void; onSegmentOpen: (segment: V4PlayerSegmentId, target?: V4NavKey) => void; onTimelineSelect: (id: string) => void; onIssueSelect: (id: string) => void; onOwnerSelect: (id: string) => void }) {
  return (
    <section className="v4-dashboard-grid" aria-label="Dashboard Grid">
      <InsightsPanel project={project} timeRange={timeRange} onOpen={onViewChange} onIssueOpen={onIssueOpen} />
      <ExternalSignalsPanel project={project} onOpen={onViewChange} />
      <ProjectOverviewPanel project={project} selected={false} onOpen={(view = "project") => onViewChange(view)} onIssueOpen={onIssueOpen} />
      <TimelinePanel project={project} selectedId={selectedTimeline} onSelect={onTimelineSelect} onOpen={() => onViewChange("release")} />
      <IssuesPanel project={project} selectedId={selectedIssue} selectedIssue={selectedIssueItem} activeRoleOwner={activeRoleOwner} onSelect={onIssueSelect} onOpen={() => onViewChange("issues")} />
      <DecisionSummaryPanel project={project} activeRoleOwner={activeRoleOwner} onOpen={onViewChange} onActionOpen={onActionOpen} />
      <ActionSummaryPanel project={project} activeRoleOwner={activeRoleOwner} onActionOpen={onActionOpen} />
      <QuadrantSummaryPanel project={project} selectedSegment={selectedSegment} onOpen={onViewChange} onSegmentOpen={onSegmentOpen} />
      <TeamOwnersPanel project={project} selectedId={selectedOwner} selectedOwner={selectedOwnerItem} activeRoleOwner={activeRoleOwner} onSelect={onOwnerSelect} onOpen={() => onViewChange("owners")} />
      <WorkflowHub project={project} activeRoleOwner={activeRoleOwner} onOpen={onViewChange} />
    </section>
  );
}

function InsightsPanel({ project, timeRange, onOpen, onIssueOpen }: { project: V4ProjectConfig; timeRange: string; onOpen: (view: V4NavKey) => void; onIssueOpen: (issueId?: string) => void }) {
  const lineName = project.id === "wukong" ? "推荐率" : "项目动能";
  const issueName = project.id === "wukong" ? "负向线索" : "风险信号";
  const solvedName = project.id === "wukong" ? "推荐评论" : "已处理";
  const focus = buildProjectOverviewFocus(project);
  return (
    <GlassCard className="v4-panel v4-insights-panel" interactive tone="cyan">
      <PanelHeader eyebrow="Momentum Trend" title="趋势洞察" action="数据分析" onAction={() => onOpen("analytics")} chips={<StatusChip source={project.lifecycle === "launched" ? "derived" : "mock"}>{timeRangeLabel(timeRange)}</StatusChip>} />
      <div className="v4-chart-stack">
        <ChartFrame label={`${lineName} / ${issueName}`} source={project.lifecycle === "launched" ? "derived" : "mock"}>
          <ResponsiveContainer width="100%" height={206}>
            <ComposedChart data={project.trends} margin={{ top: 10, right: 4, left: -24, bottom: 0 }}>
              <CartesianGrid stroke="var(--v4-chart-grid)" strokeDasharray="3 3" />
              <XAxis dataKey="label" tick={{ fill: "var(--v4-text-muted)", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis yAxisId="left" tick={{ fill: "var(--v4-text-muted)", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis yAxisId="right" orientation="right" tick={{ fill: "var(--v4-text-muted)", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<ChartTooltip source={project.lifecycle === "launched" ? "derived" : "mock"} />} />
              <Legend wrapperStyle={{ color: "var(--v4-text-secondary)", fontSize: 11 }} />
              <Bar yAxisId="right" dataKey="issues" name={issueName} fill={project.theme.chartDanger} radius={[5, 5, 0, 0]} />
              <Bar yAxisId="right" dataKey="solved" name={solvedName} fill={project.theme.chartSecondary} radius={[5, 5, 0, 0]} />
              <Line yAxisId="left" type="monotone" name={lineName} dataKey="momentum" stroke={project.theme.chartPrimary} strokeWidth={2.5} dot={{ r: 3 }} activeDot={{ r: 5 }} />
            </ComposedChart>
          </ResponsiveContainer>
        </ChartFrame>
      </div>
      <div className="v4-panel-list">
        {project.insights.map((insight) => (
          <button key={insight.title} type="button" className={cn("v4-insight-row", `v4-tone-${insight.tone}`)} onClick={() => insight.routeKey === "issues" ? onIssueOpen(focus.riskIssueId) : onOpen(insight.routeKey)}>
            <span className="v4-insight-copy"><strong>{insight.title}</strong><small>{insight.subtitle}</small></span>
            <span className="v4-insight-action"><StatusChip source={insight.source}>{insight.action}</StatusChip></span>
          </button>
        ))}
      </div>
    </GlassCard>
  );
}

function ExternalSignalsPanel({ project, onOpen }: { project: V4ProjectConfig; onOpen: (view: V4NavKey) => void }) {
  return (
    <GlassCard className="v4-panel v4-signals-panel" interactive tone="purple">
      <PanelHeader eyebrow="External Signal Radar" title="外部信号" action="查看全部" onAction={() => onOpen("signals")} />
      <div className="v4-signal-list">
        {project.signals.map((signal) => (
          <button key={signal.id} type="button" className="v4-signal-row" onClick={() => onOpen(signal.relatedWorkflow)} title={signal.action}>
            <span className="v4-signal-main"><strong>{signal.title}</strong><small>{signal.source} · {signal.time}</small></span>
            <span className="v4-signal-tags">
              <StatusChip tone={categoryTone(signal.category)}>{v4TagLabels.category[signal.category]}</StatusChip>
              <StatusChip tone={sentimentTone(signal.sentiment)}>{v4TagLabels.sentiment[signal.sentiment]}</StatusChip>
              <StatusChip source={signal.sourceType} />
            </span>
          </button>
        ))}
      </div>
    </GlassCard>
  );
}

function DecisionSummaryPanel({ project, activeRoleOwner, onOpen, onActionOpen }: { project: V4ProjectConfig; activeRoleOwner?: V4Owner; onOpen: (view: V4NavKey) => void; onActionOpen: (actionId?: string) => void }) {
  const actions = prioritizeByOwner(project.actions, activeRoleOwner, actionOwnerText).slice(0, 3);
  return (
    <GlassCard className="v4-panel v4-decision-panel" interactive tone="accent">
      <PanelHeader eyebrow="Decision Flow" title="关键决策摘要" action="管理层摘要" onAction={() => onOpen("report")} chips={<><StatusChip source={project.lifecycle === "launched" ? "derived" : "mock"} />{activeRoleOwner ? <StatusChip tone="cyan">{activeRoleOwner.role}</StatusChip> : null}</>} />
      <div className="v4-action-list v4-action-list-compact">
        {actions.map((item) => (
          <button key={item.id} type="button" className={cn("v4-action-card", `v4-tone-${severityTone(item.severity)}`)} onClick={() => onActionOpen(item.id)} title={item.nextStep}>
            <span><strong>{item.finding}</strong><small>{item.evidence}</small></span>
            <span className="v4-action-card-foot"><OwnerRoleChip role={item.ownerRole} /><TagChip tag={getV4Tag("status", item.status)} /></span>
          </button>
        ))}
      </div>
    </GlassCard>
  );
}

function ActionSummaryPanel({ project, activeRoleOwner, onActionOpen }: { project: V4ProjectConfig; activeRoleOwner?: V4Owner; onActionOpen: (actionId?: string) => void }) {
  const actions = prioritizeByOwner(project.actions, activeRoleOwner, actionOwnerText).slice(0, 4);
  return (
    <GlassCard className="v4-panel v4-action-summary-panel" interactive tone="gold">
      <PanelHeader eyebrow="Issue & Ticket Hub" title="问题工单摘要" action="问题与工单" onAction={() => onActionOpen()} chips={<><StatusChip source={project.lifecycle === "launched" ? "derived" : "mock"} />{activeRoleOwner ? <StatusChip tone="cyan">角色优先</StatusChip> : null}</>} />
      <div className="v4-action-list v4-action-list-compact">
        {actions.map((item) => (
          <button key={item.id} type="button" className={cn("v4-action-card", `v4-tone-${priorityTone(item.priority)}`)} onClick={() => onActionOpen(item.id)} title={item.nextStep}>
            <span><strong>{item.id} · {item.finding}</strong><small>{item.ownerRole} · {item.deadline} · {item.nextStep}</small></span>
            <span className="v4-action-card-foot">
              <TagChip tag={getV4Tag("priority", item.priority)} />
              <TagChip tag={getV4Tag("status", item.status)} />
              <TagChip tag={getV4Tag("source", item.source)} />
            </span>
          </button>
        ))}
      </div>
    </GlassCard>
  );
}
function QuadrantSummaryPanel({ project, selectedSegment, onOpen, onSegmentOpen }: { project: V4ProjectConfig; selectedSegment: "全部" | V4PlayerSegmentId; onOpen: (view: V4NavKey) => void; onSegmentOpen: (segment: V4PlayerSegmentId, target?: V4NavKey) => void }) {
  const disabledReason = project.analytics.quadrants.find((item) => item.disabledReason)?.disabledReason;
  return (
    <GlassCard className="v4-panel v4-quadrant-panel" interactive={!disabledReason} disabled={Boolean(disabledReason)} tone={project.id === "wukong" ? "gold" : "disabled"}>
      <PanelHeader eyebrow="Player Quadrant" title="玩家四象限摘要" action={disabledReason ? undefined : "数据分析"} onAction={disabledReason ? undefined : () => onOpen("analytics")} chips={<StatusChip source={project.lifecycle === "launched" ? "derived" : "future"} />} />
      <PlayerStrategyQuadrant project={project} variant="summary" selectedSegment={selectedSegment} onSegmentSelect={() => undefined} onSegmentOpen={onSegmentOpen} />
    </GlassCard>
  );
}

function ProjectOverviewPanel({ project, selected, onOpen, onIssueOpen }: { project: V4ProjectConfig; selected?: boolean; onOpen: (view?: V4NavKey) => void; onIssueOpen?: (issueId?: string) => void }) {
  const overviewKpis = buildOverviewKpis(project);
  const focus = buildProjectOverviewFocus(project);
  const openRiskFocus = () => {
    if (focus.riskIssueId && onIssueOpen) {
      onIssueOpen(focus.riskIssueId);
      return;
    }
    onOpen(focus.riskRoute);
  };
  return (
    <article className={cn("v4-project-overview", selected && "is-selected")}>
      <Image src={project.overviewImage} alt="" aria-hidden fill priority sizes="(max-width: 900px) 100vw, 48vw" className="v4-project-image" />
      <span className="v4-project-overlay" />
      <span className="v4-project-content">
        <span className="v4-project-header">
          <span><small>Project Overview</small><strong>{project.displayNameCn}</strong><em>{project.displayName}</em></span>
          <span className="v4-project-header-actions">
            <StatusChip tone={project.lifecycle === "launched" ? "jade" : "red"} active>{project.phaseCn}</StatusChip>
            <button type="button" className="v4-project-link" onClick={() => onOpen("project")}>项目详情</button>
          </span>
        </span>
        <span className="v4-project-body">
          <span className="v4-project-meta-stack">
            <span><small>版本</small><strong>{project.version}</strong></span>
            <span><small>平台</small><strong>{project.platform}</strong></span>
            <button type="button" onClick={() => onOpen(project.id === "wukong" ? "analytics" : "release")}><small>{project.statusMetricTitle}</small><strong>{project.statusMetricValue}</strong></button>
            <button type="button" onClick={() => onOpen("release")}><small>健康状态</small><strong>{project.healthStatusCn}</strong></button>
          </span>
          <span className="v4-project-kpi-grid">
            {overviewKpis.map((item) => (
              <button key={item.title} type="button" className={cn("v4-project-kpi", `v4-tone-${item.tone}`)} onClick={() => onOpen(item.routeKey)} title={item.caption}>
                <small>{item.title}</small><strong>{item.value}</strong><em>{item.caption}</em>
              </button>
            ))}
          </span>
        </span>
        <span className="v4-project-focus-grid">
          <button type="button" className={cn("v4-tone-red", "v4-project-focus-risk")} onClick={openRiskFocus} title={focus.riskTitle}><small>核心风险</small><strong>{focus.riskTitle}</strong></button>
          <button type="button" className={cn("v4-tone-gold", "v4-project-focus-opportunity")} onClick={() => onOpen(focus.opportunityRoute)} title={focus.opportunityTitle}><small>核心机会</small><strong>{focus.opportunityTitle}</strong></button>
        </span>
        <span className="v4-project-status-row">
          <StatusChip source={project.lifecycle === "launched" ? "real" : "mock"} />
          <StatusChip source={project.lifecycle === "launched" ? "derived" : "future"} />
        </span>
        <span className="v4-boundary-note">{project.boundaryNote}</span>
      </span>
    </article>
  );
}

function TimelinePanel({ project, selectedId, onSelect, onOpen }: { project: V4ProjectConfig; selectedId: string; onSelect: (id: string) => void; onOpen: () => void }) {
  return (
    <GlassCard className="v4-panel v4-timeline-panel" interactive tone="gold">
      <PanelHeader eyebrow="Project Timeline" title="项目时间线" action="版本时间线" onAction={onOpen} chips={<StatusChip tone="gold">本月</StatusChip>} />
      <ol className="v4-timeline-list">
        {project.timeline.map((item) => {
          const disabled = item.status === "disabled";
          return (
            <li key={item.id} className={cn("v4-timeline-item", `is-${item.status}`, selectedId === item.id && "is-selected")}>
              <button type="button" onClick={() => !disabled && onSelect(item.id)} disabled={disabled} title={item.disabledReason ?? item.detail}>
                <span className="v4-timeline-date">{item.date}</span>
                <span className="v4-timeline-copy"><strong>{item.title}</strong><small>{item.subtitle}</small></span>
                <StatusChip source={item.source} />
              </button>
            </li>
          );
        })}
      </ol>
    </GlassCard>
  );
}

function IssuesPanel({ project, selectedId, selectedIssue, activeRoleOwner, onSelect, onOpen }: { project: V4ProjectConfig; selectedId: string; selectedIssue: V4Issue; activeRoleOwner?: V4Owner; onSelect: (id: string) => void; onOpen: () => void }) {
  const issues = prioritizeByOwner(project.issues, activeRoleOwner, issueOwnerText);
  return (
    <GlassCard className="v4-panel v4-issues-panel" interactive tone="red">
      <PanelHeader eyebrow="Issue & Ticket Hub" title="待处理问题与工单" action="查看全部" onAction={onOpen} chips={activeRoleOwner ? <StatusChip tone="cyan">{activeRoleOwner.role}</StatusChip> : undefined} />
      <div className="v4-issue-table" role="table" aria-label="Issues">
        {issues.map((issueItem) => (
          <button key={issueItem.id} type="button" className={cn("v4-issue-row", selectedId === issueItem.id && "is-selected", activeRoleOwner && ownerMatchesText(activeRoleOwner, issueOwnerText(issueItem)) && "is-role-active", issueItem.disabledReason && "is-disabled")} onClick={() => !issueItem.disabledReason && onSelect(issueItem.id)} disabled={Boolean(issueItem.disabledReason)} title={issueItem.disabledReason ?? issueItem.action}>
            <span className="v4-issue-id">{issueItem.id}</span>
            <span className="v4-issue-title"><strong>{issueItem.title}</strong><small>{issueItem.updatedAt} · {issueItem.owner}</small></span>
            <StatusChip tone={severityTone(issueItem.severity)}>{v4TagLabels.severity[issueItem.severity]}</StatusChip>
            <span className="v4-owner-avatar" title={issueItem.owner}>{issueItem.owner.slice(0, 1)}</span>
          </button>
        ))}
      </div>
      <div className="v4-issue-detail">
        <span><small>当前问题</small><strong>{selectedIssue.id} · {selectedIssue.title}</strong><em>{selectedIssue.action}</em></span>
        <StatusChip source={selectedIssue.source} />
      </div>
    </GlassCard>
  );
}

function TeamOwnersPanel({ project, selectedId, selectedOwner, activeRoleOwner, onSelect, onOpen }: { project: V4ProjectConfig; selectedId: string; selectedOwner: V4Owner; activeRoleOwner?: V4Owner; onSelect: (id: string) => void; onOpen: () => void }) {
  const owners = prioritizeOwners(project.owners, activeRoleOwner ?? selectedOwner);
  return (
    <GlassCard className="v4-panel v4-team-panel" interactive tone="gold">
      <PanelHeader eyebrow="Team & Review" title="团队责任与复盘" action="团队视图" onAction={onOpen} chips={activeRoleOwner ? <StatusChip tone="cyan">当前：{activeRoleOwner.role}</StatusChip> : undefined} />
      <div className="v4-owner-grid">
        {owners.map((ownerItem) => (
          <button key={ownerItem.id} type="button" className={cn("v4-owner-card", selectedId === ownerItem.id && "is-selected", activeRoleOwner?.id === ownerItem.id && "is-role-active", ownerItem.status === "at_risk" && "is-risk")} onClick={() => onSelect(ownerItem.id)} title={`${ownerItem.progress}% · ${ownerItem.focus}`}>
            <span className="v4-owner-head"><span className="v4-owner-avatar">{ownerItem.role.slice(0, 1)}</span><span><strong>{ownerItem.role}</strong><small>{ownerItem.roleEn}</small></span></span>
            <span className="v4-owner-name">{ownerItem.focus}</span>
            <span className="v4-owner-metrics"><small>{ownerItem.tasks} 项任务</small><strong>{ownerItem.progress}%</strong></span>
            <span className="v4-owner-progress"><span style={{ width: `${ownerItem.progress}%` }} /></span>
            <span className="v4-owner-foot"><StatusChip tone={ownerStatusTone(ownerItem.status)}>{v4TagLabels.ownerStatus[ownerItem.status]}</StatusChip></span>
          </button>
        ))}
      </div>
      <div className="v4-owner-detail"><strong>{selectedOwner.role}：{selectedOwner.responsibility}</strong><small>协作：{selectedOwner.collaborators.join(" / ")}</small></div>
    </GlassCard>
  );
}

function WorkflowHub({ project, activeRoleOwner, onOpen }: { project: V4ProjectConfig; activeRoleOwner?: V4Owner; onOpen: (view: V4NavKey) => void }) {
  const ownerWorkflows = prioritizeOwners(project.owners, activeRoleOwner).map((owner) => ({ owner, workflow: workflowForOwner(owner, project) }));

  return (
    <GlassCard className="v4-panel v4-workflow-panel" interactive tone="accent">
      <PanelHeader eyebrow="Team Workflows" title="团队工作流" chips={<><StatusChip tone={project.id === "wukong" ? "jade" : "red"}>{project.lifecycle === "launched" ? "上线运营" : "预发行"}</StatusChip>{activeRoleOwner ? <StatusChip tone="cyan">权限视角</StatusChip> : null}</>} />
      <div className="v4-workflow-grid v4-team-workflow-grid">
        {ownerWorkflows.map(({ owner, workflow }) => (
          <button key={owner.id} type="button" className={cn("v4-workflow-card", activeRoleOwner?.id === owner.id && "is-selected", owner.status === "at_risk" && "is-priority", workflow.disabledReason && "is-disabled")} onClick={() => !workflow.disabledReason && onOpen(workflow.routeKey)} disabled={Boolean(workflow.disabledReason)} title={workflow.disabledReason ?? workflow.description}>
            <span className="v4-workflow-icon"><V4Icon name={workflow.icon} className="v4-icon" /></span>
            <span><strong>{owner.role}</strong><small>{workflow.title}</small><em>{workflow.disabledReason ?? workflow.description}</em></span>
            <StatusChip tone={ownerStatusTone(owner.status)}>{workflow.disabledReason ? "不可用" : `${owner.tasks} 项`}</StatusChip>
          </button>
        ))}
      </div>
    </GlassCard>
  );
}

function WorkspacePage({ activeView, project, selectedIssue, selectedOwner, selectedActionId, activeRoleOwner, selectedSegment, onViewChange, onIssueOpen, onActionOpen, onSegmentOpen, onSegmentSelect, onIssueSelect, onOwnerSelect, onTimelineSelect }: { activeView: V4NavKey; project: V4ProjectConfig; selectedIssue: V4Issue; selectedOwner: V4Owner; selectedActionId: string; activeRoleOwner?: V4Owner; selectedSegment: "全部" | V4PlayerSegmentId; onViewChange: (view: V4NavKey) => void; onIssueOpen: (issueId?: string) => void; onActionOpen: (actionId?: string) => void; onSegmentOpen: (segment: V4PlayerSegmentId, target?: V4NavKey) => void; onSegmentSelect: (segment: "全部" | V4PlayerSegmentId) => void; onIssueSelect: (id: string) => void; onOwnerSelect: (id: string) => void; onTimelineSelect: (id: string) => void }) {
  const meta = workspaceMeta(activeView, project);
  const feedbackDisabled = activeView === "feedback" && project.disabledModules.feedback;
  return (
    <section className="v4-workspace-page" aria-label={meta.title}>
      <div className="v4-workspace-hero">
        <div>
          <small>{meta.eyebrow}</small>
          <h2>{meta.title}</h2>
          <p>{meta.description}</p>
          <div className="v4-workspace-chips">
            <StatusChip tone={project.lifecycle === "launched" ? "jade" : "red"}>{project.phaseCn}</StatusChip>
            <StatusChip source={project.lifecycle === "launched" ? "derived" : "mock"} />
            {activeRoleOwner ? <StatusChip tone="cyan">团队视角：{activeRoleOwner.role}</StatusChip> : <StatusChip tone="slate">全局管理视角</StatusChip>}
            {feedbackDisabled ? <StatusChip tone="disabled">不可用</StatusChip> : null}
          </div>
        </div>
        <button type="button" onClick={() => onViewChange("dashboard")}><V4Icon name="layout" className="v4-icon" />返回项目总览</button>
      </div>
      {activeView === "project" ? <ProjectWorkspace project={project} onOpen={onViewChange} onIssueOpen={onIssueOpen} onActionOpen={onActionOpen} /> : null}
      {activeView === "analytics" ? <AnalyticsWorkspace project={project} selectedSegment={selectedSegment} onOpen={onViewChange} onSegmentOpen={onSegmentOpen} onSegmentSelect={onSegmentSelect} /> : null}
      {activeView === "issues" ? <IssueWorkspace project={project} selectedIssue={selectedIssue} selectedActionId={selectedActionId} activeRoleOwner={activeRoleOwner} selectedSegment={selectedSegment} onIssueSelect={onIssueSelect} onOpen={onViewChange} onActionOpen={onActionOpen} /> : null}
      {activeView === "actions" ? <IssueWorkspace project={project} selectedIssue={selectedIssue} selectedActionId={selectedActionId} activeRoleOwner={activeRoleOwner} selectedSegment={selectedSegment} onIssueSelect={onIssueSelect} onOpen={onViewChange} onActionOpen={onActionOpen} /> : null}
      {activeView === "release" ? <ReleaseWorkspace project={project} onTimelineSelect={onTimelineSelect} /> : null}
      {activeView === "signals" ? <SignalsWorkspace project={project} onOpen={onViewChange} /> : null}
      {activeView === "content" ? <ContentWorkspace project={project} onOpen={onViewChange} /> : null}
      {activeView === "feedback" ? feedbackDisabled ? <DisabledFeedback project={project} /> : <FeedbackWorkspace project={project} selectedSegment={selectedSegment} onOpen={onViewChange} onSegmentOpen={onSegmentOpen} onSegmentSelect={onSegmentSelect} /> : null}
      {activeView === "owners" ? <OwnersWorkspace project={project} selectedOwner={selectedOwner} activeRoleOwner={activeRoleOwner} onOwnerSelect={onOwnerSelect} /> : null}
      {activeView === "report" ? <ReportWorkspace project={project} onActionOpen={onActionOpen} /> : null}
      {activeView === "settings" ? <SettingsWorkspace project={project} /> : null}
    </section>
  );
}

function ProjectWorkspace({ project, onOpen, onIssueOpen, onActionOpen }: { project: V4ProjectConfig; onOpen: (view: V4NavKey) => void; onIssueOpen: (issueId?: string) => void; onActionOpen: (actionId?: string) => void }) {
  const overviewKpis = buildOverviewKpis(project);
  const activeActions = project.actions.slice(0, 3);
  const timelineItems = project.timeline.slice(0, 4);
  const focus = buildProjectOverviewFocus(project);
  return (
    <div className="v4-workspace-grid v4-workspace-grid-wide v4-project-workspace-grid">
      <ProjectOverviewPanel project={project} selected onOpen={(view = "project") => onOpen(view)} onIssueOpen={onIssueOpen} />
      <GlassCard className="v4-workspace-card" tone="gold">
        <PanelHeader eyebrow="Project Status" title="项目状态" chips={<TagChip tag={getV4Tag("projectStage", project.lifecycle)} />} />
        <div className="v4-project-status-grid">
          {overviewKpis.map((item) => (
            <button key={item.title} type="button" className={cn("v4-project-status-tile", `v4-tone-${item.tone}`)} onClick={() => item.title.includes("问题") || item.title.includes("风险") ? onIssueOpen(focus.riskIssueId) : onOpen(item.title.includes("信号") ? "signals" : "analytics")}>
              <small>{item.title}</small>
              <strong>{item.value}</strong>
              <em>{item.caption}</em>
            </button>
          ))}
        </div>
        <p className="v4-workspace-note">{project.viewFocus}</p>
      </GlassCard>
      <GlassCard className="v4-workspace-card" tone="amber">
        <PanelHeader eyebrow="Risk & Opportunity" title="核心风险与机会" action="问题与工单" onAction={() => onOpen("issues")} />
        <InfoList items={[...project.issues.slice(0, 3).map((item) => ({ title: item.title, detail: item.action, source: item.source })), ...project.signals.slice(0, 2).map((item) => ({ title: item.title, detail: item.action, source: item.sourceType }))]} />
      </GlassCard>
      <GlassCard className="v4-workspace-card" tone="accent">
        <PanelHeader eyebrow="Action Tickets" title="行动工单入口" action="查看工单" onAction={() => onOpen("issues")} />
        <div className="v4-action-list">
          {activeActions.map((item) => (
            <button key={item.id} type="button" className={cn("v4-action-card", `v4-tone-${severityTone(item.severity)}`)} onClick={() => onActionOpen(item.id)} title={item.sourceCommentExcerpt}>
              <span><strong>{item.id} · {item.finding}</strong><small>{workflowLabels[item.workflowId]} · {item.nextAction}</small></span>
              <span className="v4-action-card-foot">
                <TagChip tag={getV4Tag("category", item.category)} />
                <TagChip tag={getV4Tag("severity", item.severity)} />
                <TagChip tag={getV4Tag("source", item.sourceType)} />
              </span>
            </button>
          ))}
        </div>
      </GlassCard>
      <GlassCard className="v4-workspace-card" tone="purple">
        <PanelHeader eyebrow="Timeline Snapshot" title="时间线摘要" action="版本时间线" onAction={() => onOpen("release")} />
        <ol className="v4-timeline-list v4-timeline-list-roomy">
          {timelineItems.map((item) => (
            <li key={item.id} className={cn("v4-timeline-item", `is-${item.status}`)}>
              <button type="button" onClick={() => item.status !== "disabled" && onOpen("release")} disabled={item.status === "disabled"} title={item.disabledReason ?? item.detail}>
                <span className="v4-timeline-date">{item.date}</span>
                <span className="v4-timeline-copy"><strong>{item.title}</strong><small>{item.detail}</small></span>
                <StatusChip source={item.source} />
              </button>
            </li>
          ))}
        </ol>
      </GlassCard>
      <GlassCard className="v4-workspace-card" tone="cyan">
        <PanelHeader eyebrow="Boundary" title="数据边界" action="数据资产" onAction={() => onOpen("settings")} />
        <p className="v4-workspace-note">{project.boundaryNote}</p>
        <div className="v4-settings-tags"><StatusChip source={project.lifecycle === "launched" ? "real" : "mock"} /><StatusChip source={project.lifecycle === "launched" ? "derived" : "future"} /></div>
      </GlassCard>
    </div>
  );
}
function AnalyticsWorkspace({ project, selectedSegment, onOpen, onSegmentOpen, onSegmentSelect }: { project: V4ProjectConfig; selectedSegment: "全部" | V4PlayerSegmentId; onOpen: (view: V4NavKey) => void; onSegmentOpen: (segment: V4PlayerSegmentId, target?: V4NavKey) => void; onSegmentSelect: (segment: "全部" | V4PlayerSegmentId) => void }) {
  return (
    <div className="v4-workspace-grid v4-analytics-workspace">
      <MarketingKpiPanel project={project} />
      <MarketingCurveCard project={project} />
      <PlayerValueDecisionQuadrantCard project={project} onOpen={onOpen} />
      <FeedbackEntryCard project={project} selectedSegment={selectedSegment} onOpen={onOpen} onSegmentOpen={onSegmentOpen} />
      <GlassCard className="v4-workspace-card v4-workspace-card-xl v4-analytics-trend-card" tone="accent">
        <PanelHeader eyebrow="Trend" title={project.id === "wukong" ? "评论量与推荐率趋势" : "预发行动能趋势"} chips={<StatusChip source={project.lifecycle === "launched" ? "real" : "mock"} />} />
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={project.analytics.reviewTrend} margin={{ top: 12, right: 18, left: -18, bottom: 4 }}>
            <CartesianGrid stroke="var(--v4-chart-grid)" strokeDasharray="3 3" />
            <XAxis dataKey="label" tick={{ fill: "var(--v4-text-muted)", fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: "var(--v4-text-muted)", fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip content={<ChartTooltip source={project.lifecycle === "launched" ? "real" : "mock"} />} />
            <Legend wrapperStyle={{ color: "var(--v4-text-secondary)", fontSize: 11 }} />
            <Line type="monotone" dataKey="momentum" name={project.id === "wukong" ? "推荐率" : "项目动能"} stroke={project.theme.chartPrimary} strokeWidth={2.5} dot={{ r: 3 }} />
          </LineChart>
        </ResponsiveContainer>
      </GlassCard>
      <GlassCard className="v4-workspace-card v4-workspace-card-xl v4-analytics-volume-card" tone="gold">
        <PanelHeader eyebrow="Volume" title={project.id === "wukong" ? "评论量 / 不推荐线索" : "风险处理趋势"} chips={<StatusChip source={project.lifecycle === "launched" ? "derived" : "mock"} />} />
        <ResponsiveContainer width="100%" height={230}>
          <BarChart data={project.analytics.reviewTrend} margin={{ top: 12, right: 18, left: -18, bottom: 4 }}>
            <CartesianGrid stroke="var(--v4-chart-grid)" strokeDasharray="3 3" />
            <XAxis dataKey="label" tick={{ fill: "var(--v4-text-muted)", fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: "var(--v4-text-muted)", fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip content={<ChartTooltip source={project.lifecycle === "launched" ? "derived" : "mock"} />} />
            <Legend wrapperStyle={{ color: "var(--v4-text-secondary)", fontSize: 11 }} />
            <Bar dataKey="solved" name={project.id === "wukong" ? "推荐评论" : "已处理"} fill={project.theme.chartSecondary} radius={[5, 5, 0, 0]} />
            <Bar dataKey="issues" name={project.id === "wukong" ? "不推荐评论" : "风险信号"} fill={project.theme.chartDanger} radius={[5, 5, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </GlassCard>
      <DistributionCard className="v4-analytics-topic-card" title={project.id === "wukong" ? "主题分布" : "传播机会分布"} data={project.analytics.topicDistribution} tone="purple" />
      <DistributionCard className="v4-analytics-issue-card" title={project.id === "wukong" ? "问题分布" : "风险类型分布"} data={project.analytics.issueDistribution} tone="red" />
      <DistributionCard className="v4-analytics-sentiment-card" title={project.id === "wukong" ? "情绪 / 推荐分布" : "信号方向"} data={project.analytics.sentimentDistribution} tone={project.id === "wukong" ? "jade" : "red"} />
      <DistributionCard className="v4-analytics-playtime-card" title={project.id === "wukong" ? "游戏时长分布" : "未来反馈接入"} data={project.analytics.playtimeDistribution} tone="gold" />
      <PlaytimeSentimentScatter project={project} variant="full" onOpen={onOpen} />
      <PlayerStrategyQuadrant project={project} variant="full" selectedSegment={selectedSegment} onSegmentSelect={onSegmentSelect} onSegmentOpen={onSegmentOpen} />
      <DataQualityCard project={project} />
    </div>
  );
}

function FeedbackEntryCard({ project, selectedSegment, onOpen, onSegmentOpen }: { project: V4ProjectConfig; selectedSegment: "全部" | V4PlayerSegmentId; onOpen: (view: V4NavKey) => void; onSegmentOpen: (segment: V4PlayerSegmentId, target?: V4NavKey) => void }) {
  const disabledReason = project.disabledModules.feedback;
  const sampleKpi = project.kpis.find((item) => item.key === "sample");
  const recommendKpi = project.kpis.find((item) => item.key === "sentiment");
  const negativeKpi = project.kpis.find((item) => item.key === "negative" || item.key === "issues");
  const liveQuadrants = project.analytics.quadrants.filter((item) => item.id !== "future" && !item.disabledReason);
  const selectedQuadrant = selectedSegment === "全部" ? liveQuadrants[0] : liveQuadrants.find((item) => item.id === selectedSegment) ?? liveQuadrants[0];
  const topTopics = project.analytics.topicDistribution.slice(0, 3).map((item) => item.label).join(" / ") || "等待接入";
  const canOpenFeedback = !disabledReason;
  const source = project.lifecycle === "launched" ? "real" : "future";

  return (
    <GlassCard className="v4-workspace-card v4-workspace-card-xl v4-feedback-entry-card" tone={canOpenFeedback ? "jade" : "disabled"} disabled={!canOpenFeedback}>
      <PanelHeader
        eyebrow="Player Feedback"
        title="玩家反馈分析入口"
        action={canOpenFeedback ? "进入玩家反馈" : "数据资产"}
        onAction={() => onOpen(canOpenFeedback ? "feedback" : "settings")}
        chips={<><StatusChip source={source} />{selectedQuadrant ? <TagChip tag={getV4Tag("category", selectedQuadrant.title)} /> : <TagChip tag={getV4Tag("availability", canOpenFeedback ? "available" : "unavailable")} />}</>}
      />
      <div className="v4-feedback-entry-grid">
        <button type="button" className="v4-feedback-entry-tile v4-tone-jade" onClick={() => onOpen("feedback")} disabled={!canOpenFeedback}>
          <small>样本池</small>
          <strong>{sampleKpi?.value ?? project.feedback.length.toLocaleString("zh-CN")}</strong>
          <span>{canOpenFeedback ? "查看真实评论样本与主题筛选" : disabledReason}</span>
        </button>
        <button type="button" className="v4-feedback-entry-tile v4-tone-red" onClick={() => onOpen("issues")} disabled={!canOpenFeedback}>
          <small>负向线索</small>
          <strong>{negativeKpi?.value ?? "--"}</strong>
          <span>进入问题与工单中心定位风险</span>
        </button>
        <button type="button" className="v4-feedback-entry-tile v4-tone-gold" onClick={() => selectedQuadrant && onSegmentOpen(selectedQuadrant.id as V4PlayerSegmentId, "feedback")} disabled={!canOpenFeedback || !selectedQuadrant}>
          <small>四象限筛选</small>
          <strong>{selectedQuadrant?.title ?? "未启用"}</strong>
          <span>{selectedQuadrant ? `${selectedQuadrant.count.toLocaleString("zh-CN")} 条 · ${selectedQuadrant.share.toFixed(1)}%` : "等待玩家反馈接入"}</span>
        </button>
        <button type="button" className="v4-feedback-entry-tile v4-tone-cyan" onClick={() => onOpen("analytics")} disabled={!canOpenFeedback}>
          <small>推荐率</small>
          <strong>{recommendKpi?.value ?? "--"}</strong>
          <span>{topTopics}</span>
        </button>
      </div>
      <p className="v4-workspace-note">{canOpenFeedback ? "玩家反馈页承载完整样本、四象限筛选、关联问题和社区动作；数据分析页只保留入口与摘要，避免重复占用管理层摘要空间。" : "预发行项目不展示悟空玩家评论，需接入试玩反馈、媒体试玩或上线后评论后启用。"}</p>
    </GlassCard>
  );
}

function MarketingKpiPanel({ project }: { project: V4ProjectConfig }) {
  const metrics = getMarketingMetrics(project);
  return (
    <GlassCard className="v4-workspace-card v4-workspace-card-xl v4-marketing-kpi-panel" tone="jade">
      <PanelHeader eyebrow="Marketing KPI" title="营销与商业指标" chips={<><StatusChip source={project.id === "wukong" ? "public" : "future"} /><StatusChip source="mock">曲线拟合</StatusChip></>} />
      <div className="v4-marketing-kpi-grid">
        {metrics.map((metric) => (
          <article key={metric.title} className={cn("v4-marketing-kpi", `v4-tone-${metric.tone}`)}>
            <small>{metric.title}</small>
            <strong>{metric.value}</strong>
            <span>{metric.detail}</span>
            <StatusChip source={metric.source}>{metric.sourceLabel}</StatusChip>
          </article>
        ))}
      </div>
      <p className="v4-workspace-note">公开销量、Steam 峰值和报道口径只作为外部参考，不等同于内部销售、收入、退款或留存台账；愿望单、投放、渠道归因和营销曲线需未来接入。</p>
    </GlassCard>
  );
}

function MarketingCurveCard({ project }: { project: V4ProjectConfig }) {
  const data = getMarketingCurve(project);
  return (
    <GlassCard className="v4-workspace-card v4-workspace-card-xl v4-marketing-curve-card" tone="gold">
      <PanelHeader eyebrow="Sales / Marketing Curve" title={project.id === "wukong" ? "销量锚点与营销曲线" : "预发行热度与愿望单接入"} chips={<><StatusChip source={project.id === "wukong" ? "public" : "future"} /><StatusChip source="mock">趋势曲线</StatusChip></>} />
      <ResponsiveContainer width="100%" height={250}>
        <LineChart data={data} margin={{ top: 12, right: 18, left: -18, bottom: 4 }}>
          <CartesianGrid stroke="var(--v4-chart-grid)" strokeDasharray="3 3" />
          <XAxis dataKey="label" tick={{ fill: "var(--v4-text-muted)", fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: "var(--v4-text-muted)", fontSize: 11 }} axisLine={false} tickLine={false} />
          <Tooltip content={<ChartTooltip source={project.id === "wukong" ? "public" : "mock"} />} />
          <Legend wrapperStyle={{ color: "var(--v4-text-secondary)", fontSize: 11 }} />
          <Line type="monotone" dataKey="sales" name={project.id === "wukong" ? "累计销量锚点 / 万份" : "愿望单指数"} stroke={project.theme.chartSecondary} strokeWidth={2.6} dot={{ r: 3 }} />
          <Line type="monotone" dataKey="marketing" name={project.id === "wukong" ? "营销声量指数" : "预热声量指数"} stroke={project.theme.chartPrimary} strokeWidth={2.4} dot={{ r: 3 }} />
        </LineChart>
      </ResponsiveContainer>
      <InfoList items={data.filter((item) => item.note).slice(0, 4).map((item) => ({ title: item.label, detail: item.note ?? "", source: item.source }))} />
    </GlassCard>
  );
}

function PlayerValueDecisionQuadrantCard({ project, onOpen }: { project: V4ProjectConfig; onOpen: (view: V4NavKey) => void }) {
  const points = project.analytics.scatterPoints;
  const disabledReason = project.analytics.quadrants.find((item) => item.disabledReason)?.disabledReason ?? project.disabledModules.feedback;
  const chartPoints = useMemo(() => points.slice(0, 48).map((point) => ({ ...point, plotPlaytimeHours: Math.min(point.playtimeHours, 40) })), [points]);
  const legendTopics = useMemo(() => Array.from(new Set(points.map((point) => point.topic))).slice(0, 7), [points]);
  const [selectedPointId, setSelectedPointId] = useState(chartPoints[0]?.id ?? "");

  useEffect(() => {
    setSelectedPointId(chartPoints[0]?.id ?? "");
  }, [chartPoints, project.id]);

  if (disabledReason || !chartPoints.length) {
    return (
      <GlassCard className="v4-workspace-card v4-workspace-card-xl v4-player-value-card" tone="disabled" disabled>
        <PanelHeader eyebrow="Player Value Quadrant" title="玩家价值决策四象限" chips={<><StatusChip source="future" /><TagChip tag={getV4Tag("availability", "unavailable")} /></>} />
        <div className="v4-chart-disabled">
          <p className="v4-disabled-copy">{disabledReason ?? "当前项目未接入真实玩家反馈，不能展示玩家价值决策四象限。"}</p>
          <p className="v4-disabled-copy">接入条件：正式评论、试玩反馈或问卷样本进入数据池后启用。</p>
        </div>
      </GlassCard>
    );
  }

  return (
    <GlassCard className="v4-workspace-card v4-workspace-card-xl v4-player-value-card" tone="cyan">
      <PanelHeader
        eyebrow="Player Value Quadrant"
        title="玩家价值决策四象限"
        action="进入玩家反馈"
        onAction={() => onOpen("feedback")}
        chips={<StatusChip source="derived" />}
      />
      <div className="v4-value-quadrant-legend" aria-label="玩家评论主题颜色">
        {legendTopics.map((topic) => (
          <span key={topic}><i style={{ background: topicColor(topic) }} />{topic}</span>
        ))}
      </div>
      <div className="v4-value-quadrant-chart" role="img" aria-label="玩家价值决策四象限，X 轴为游戏时长，Y 轴为评论情绪分">
        <span className="v4-value-quadrant-label is-initial">初始好感用户</span>
        <span className="v4-value-quadrant-label is-core">核心口碑用户</span>
        <span className="v4-value-quadrant-label is-churn">早期流失风险</span>
        <span className="v4-value-quadrant-label is-deep">深度反馈用户</span>
        <span className="v4-value-axis-note is-y">Y 轴：评论情绪分（-1 负向 / +1 正向）</span>
        <span className="v4-value-axis-note is-x">X 轴：游戏时长（小时，40h 封顶显示）</span>
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ top: 24, right: 18, bottom: 28, left: -2 }}>
            <CartesianGrid stroke="var(--v4-chart-grid)" strokeDasharray="3 3" />
            <ReferenceArea x1={0} x2={10} y1={0} y2={1} fill="var(--v4-value-positive-area)" stroke="none" />
            <ReferenceArea x1={10} x2={40} y1={0} y2={1} fill="var(--v4-value-core-area)" stroke="none" />
            <ReferenceArea x1={0} x2={10} y1={-1} y2={0} fill="var(--v4-value-risk-area)" stroke="none" />
            <ReferenceArea x1={10} x2={40} y1={-1} y2={0} fill="var(--v4-value-deep-area)" stroke="none" />
            <XAxis type="number" dataKey="plotPlaytimeHours" name="游戏时长" unit="h" domain={[0, 40]} ticks={[0, 10, 20, 30, 40]} tick={{ fill: "var(--v4-text-muted)", fontSize: 10 }} axisLine={false} tickLine={false} />
            <YAxis type="number" dataKey="sentimentScore" name="情绪分" domain={[-1, 1]} ticks={[-1, -0.5, 0, 0.5, 1]} tick={{ fill: "var(--v4-text-muted)", fontSize: 10 }} axisLine={false} tickLine={false} />
            <ZAxis type="number" dataKey="reviewCount" range={[50, 420]} />
            <ReferenceLine x={10} stroke="var(--v4-border-strong)" strokeDasharray="5 5" />
            <ReferenceLine y={0} stroke="var(--v4-border-strong)" strokeDasharray="5 5" />
            <Tooltip cursor={{ strokeDasharray: "3 3" }} content={<SegmentTooltip />} />
            <Scatter data={chartPoints} onClick={(entry: unknown) => {
              const payload = (entry as { payload?: PlayerSegmentPoint }).payload;
              if (payload) setSelectedPointId(payload.id);
            }}>
              {chartPoints.map((point) => (
                <Cell key={point.id} fill={topicColor(point.topic)} stroke={selectedPointId === point.id ? "var(--v4-text)" : topicColor(point.topic)} strokeWidth={selectedPointId === point.id ? 2 : 1} />
              ))}
            </Scatter>
          </ScatterChart>
        </ResponsiveContainer>
      </div>
    </GlassCard>
  );
}

type SegmentChartVariant = "summary" | "full" | "filter";

function PlaytimeSentimentScatter({ project, variant, onOpen }: { project: V4ProjectConfig; variant: Exclude<SegmentChartVariant, "filter">; onOpen: (view: V4NavKey) => void }) {
  const points = project.analytics.scatterPoints;
  const disabledReason = project.analytics.quadrants.find((item) => item.disabledReason)?.disabledReason;
  const [selectedPointId, setSelectedPointId] = useState(points[0]?.id ?? "");
  const selectedPoint = points.find((point) => point.id === selectedPointId) ?? points[0];

  useEffect(() => {
    setSelectedPointId(points[0]?.id ?? "");
  }, [project.id, points]);

  if (disabledReason || !points.length) {
    return (
      <GlassCard className="v4-workspace-card v4-workspace-card-xl v4-analytics-scatter-card" tone="disabled" disabled>
        <PanelHeader eyebrow="Scatter" title="时长 × 情绪散点图" chips={<><TagChip tag={getV4Tag("source", "future")} /><TagChip tag={getV4Tag("availability", "unavailable")} /></>} />
        <div className="v4-chart-disabled">
          <p className="v4-disabled-copy">{disabledReason ?? "当前项目暂无可用于散点图的玩家反馈数据。"}</p>
          <p className="v4-disabled-copy">预发行阶段可使用外部信号 x 风险等级矩阵替代，但不得命名为玩家四象限。</p>
        </div>
      </GlassCard>
    );
  }

  return (
    <GlassCard className="v4-workspace-card v4-workspace-card-xl v4-analytics-scatter-card" tone="accent">
      <PanelHeader eyebrow="Playtime Sentiment Scatter" title="时长 × 情绪散点图" chips={<><StatusChip source="derived" /><TagChip tag={getV4Tag("workflow", "feedback")} /></>} />
      <div className={cn("v4-scatter-chart", `is-${variant}`)}>
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ top: 18, right: 18, bottom: 18, left: 8 }}>
            <CartesianGrid stroke="var(--v4-chart-grid)" strokeDasharray="3 3" />
            <XAxis type="number" dataKey="playtimeHours" name="游戏时长" unit="h" domain={[0, 55]} tick={{ fill: "var(--v4-text-muted)", fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis type="number" dataKey="sentimentScore" name="情绪分值" domain={[-1, 1]} tick={{ fill: "var(--v4-text-muted)", fontSize: 11 }} axisLine={false} tickLine={false} />
            <ZAxis type="number" dataKey="reviewCount" range={[80, 760]} />
            <ReferenceLine x={10} stroke="var(--v4-border-strong)" strokeDasharray="5 5" label={{ value: "10h", fill: "var(--v4-text-muted)", fontSize: 11 }} />
            <ReferenceLine y={0} stroke="var(--v4-border-strong)" strokeDasharray="5 5" label={{ value: "情绪中线", fill: "var(--v4-text-muted)", fontSize: 11 }} />
            <Tooltip cursor={{ strokeDasharray: "3 3" }} content={<SegmentTooltip />} />
            <Scatter data={points} onClick={(entry: unknown) => {
              const payload = (entry as { payload?: PlayerSegmentPoint }).payload;
              if (payload) setSelectedPointId(payload.id);
            }}>
              {points.map((point) => <Cell key={point.id} fill={segmentColor(point.quadrant)} stroke={selectedPointId === point.id ? "var(--v4-text)" : segmentColor(point.quadrant)} />)}
            </Scatter>
          </ScatterChart>
        </ResponsiveContainer>
      </div>
      {selectedPoint ? <SegmentDetail point={selectedPoint} onOpen={onOpen} /> : null}
    </GlassCard>
  );
}

function PlayerStrategyQuadrant({ project, variant, selectedSegment, onSegmentSelect, onSegmentOpen }: { project: V4ProjectConfig; variant: SegmentChartVariant; selectedSegment: "全部" | V4PlayerSegmentId; onSegmentSelect: (segment: "全部" | V4PlayerSegmentId) => void; onSegmentOpen: (segment: V4PlayerSegmentId, target?: V4NavKey) => void }) {
  const disabledReason = project.analytics.quadrants.find((item) => item.disabledReason)?.disabledReason;
  const quadrants = project.analytics.quadrants.filter((item) => item.id !== "future");
  const points = project.analytics.scatterPoints;
  const defaultSegment = quadrants[0]?.id !== "future" ? quadrants[0]?.id : "early_churn_risk";
  const [localSegment, setLocalSegment] = useState<V4PlayerSegmentId>(defaultSegment as V4PlayerSegmentId);
  const selectedId = selectedSegment === "全部" ? localSegment : selectedSegment;
  const selectedQuadrant = quadrants.find((item) => item.id === selectedId) ?? quadrants[0];
  const selectedPoints = points.filter((point) => point.quadrant === selectedId).sort((a, b) => b.reviewCount - a.reviewCount);

  useEffect(() => {
    if (project.id === "zhongkui") return;
    setLocalSegment(defaultSegment as V4PlayerSegmentId);
  }, [defaultSegment, project.id]);

  if (disabledReason || !quadrants.length || !points.length) {
    return (
      <div className="v4-quadrant-disabled">
        <p className="v4-disabled-copy">预发行阶段未接入真实玩家反馈。</p>
        <p className="v4-disabled-copy">玩家四象限将在试玩反馈、媒体试玩、社区问卷或正式上线后启用。</p>
        <div className="v4-settings-tags"><TagChip tag={getV4Tag("source", "future")} /><TagChip tag={getV4Tag("availability", "unavailable")} /></div>
      </div>
    );
  }

  const selectSegment = (segment: V4PlayerSegmentId, openPrimary = false) => {
    setLocalSegment(segment);
    onSegmentSelect(segment);
    if (openPrimary) onSegmentOpen(segment, playerSegmentMeta[segment].primaryRoute);
  };

  return (
    <div className={cn("v4-player-quadrant", `is-${variant}`)}>
      <div className="v4-player-quadrant-chart" role="img" aria-label="玩家策略四象限：X 轴为游戏时长，Y 轴为情绪或推荐倾向">
        <span className="v4-quadrant-axis-x">游戏时长 Playtime</span>
        <span className="v4-quadrant-axis-y">情绪 / 推荐倾向</span>
        <span className="v4-quadrant-threshold-x" />
        <span className="v4-quadrant-threshold-y" />
        {playerSegmentOrder.map((segment) => {
          const meta = playerSegmentMeta[segment];
          const quadrant = quadrants.find((item) => item.id === segment);
          const segmentPoints = points.filter((point) => point.quadrant === segment).sort((a, b) => b.reviewCount - a.reviewCount);
          if (!quadrant) return null;
          return (
            <button key={segment} type="button" className={cn("v4-quadrant-zone", `is-${meta.className}`, selectedId === segment && "is-selected")} onClick={() => selectSegment(segment, variant === "summary")} title={`${meta.axisLabel} · ${meta.description}`}>
              <span className="v4-quadrant-zone-kicker">{meta.axisLabel}</span>
              <strong>{quadrant.title}</strong>
              <small>{quadrant.count.toLocaleString("zh-CN")} 条 · {quadrant.share.toFixed(1)}%</small>
              <span className="v4-quadrant-zone-topics">{segmentPoints.slice(0, 2).map((point) => point.topic).join(" / ") || quadrant.topTopics.slice(0, 2).join(" / ")}</span>
              <span className="v4-quadrant-zone-action">{quadrant.generatedOutput}</span>
            </button>
          );
        })}
        {points.map((point) => {
          const meta = getPlayerSegmentMeta(point.quadrant);
          return (
            <button key={point.id} type="button" className={cn("v4-quadrant-point", `is-${meta.className}`, selectedId === point.quadrant && "is-selected")} style={segmentPointStyle(point)} onClick={() => selectSegment(point.quadrant, variant === "summary")} title={`${point.topic} · ${point.reviewCount.toLocaleString("zh-CN")} 条 · 推荐率 ${point.recommendRate}% · ${point.description}`}>
              <span>{point.topic}</span>
            </button>
          );
        })}
      </div>
      {variant !== "summary" && selectedQuadrant ? (
        <div className="v4-quadrant-selected-detail">
          <QuadrantCard item={selectedQuadrant} selected />
          <div className="v4-quadrant-evidence-list" aria-label="Selected quadrant evidence">
            {selectedPoints.slice(0, 3).map((point) => (
              <button key={point.id} type="button" className="v4-quadrant-evidence-row" onClick={() => selectSegment(point.quadrant)} title={point.description}>
                <span><strong>{point.topic}</strong><small>{point.description}</small></span>
                <span>{point.reviewCount.toLocaleString("zh-CN")} 条</span>
              </button>
            ))}
          </div>
          <div className="v4-action-buttons">
            <button type="button" className="v4-inline-action" onClick={() => onSegmentOpen(selectedQuadrant.id as V4PlayerSegmentId, quadrantDrilldownRoutes[selectedQuadrant.id]?.primary ?? "feedback")}>进入反馈筛选</button>
            <button type="button" className="v4-inline-action" onClick={() => onSegmentOpen(selectedQuadrant.id as V4PlayerSegmentId, quadrantDrilldownRoutes[selectedQuadrant.id]?.secondary ?? "issues")}>进入关联工作流</button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function SegmentTooltip({ active, payload }: { active?: boolean; payload?: Array<{ payload?: PlayerSegmentPoint }> }) {
  const point = payload?.[0]?.payload;
  if (!active || !point) return null;
  const meta = getPlayerSegmentMeta(point.quadrant);
  return (
    <div className="v4-chart-tooltip v4-segment-tooltip">
      <strong>{point.topic}</strong>
      <span>游戏时长：{point.playtimeHours}h</span>
      <span>情绪分值：{point.sentimentScore.toFixed(2)} / 推荐率 {point.recommendRate}%</span>
      <span>评论数：{point.reviewCount.toLocaleString("zh-CN")}</span>
      <span>所属象限：{meta.title}</span>
      <span>建议动作：{point.action}</span>
      <em>{v4TagLabels.source[point.source]}</em>
    </div>
  );
}

function SegmentDetail({ point, onOpen }: { point: PlayerSegmentPoint; onOpen: (view: V4NavKey) => void }) {
  const meta = getPlayerSegmentMeta(point.quadrant);
  return (
    <div className="v4-segment-detail">
      <div>
        <strong>{point.label}</strong>
        <p>{point.description}</p>
      </div>
      <div className="v4-settings-tags">
        <TagChip tag={getV4Tag("category", point.topic)} />
        <TagChip tag={getV4Tag("priority", point.priority)} />
        <TagChip tag={getV4Tag("source", point.source)} />
        <TagChip tag={getV4Tag("workflow", meta.primaryRoute)} />
      </div>
      <div className="v4-action-buttons">
        <button type="button" className="v4-inline-action" onClick={() => onOpen(meta.primaryRoute)}>进入 Player Feedback</button>
        <button type="button" className="v4-inline-action" onClick={() => onOpen(meta.secondaryRoute)}>进入关联工作流</button>
      </div>
    </div>
  );
}

function segmentColor(segment: V4PlayerSegmentId): string {
  if (segment === "early_churn_risk") return "var(--v4-chart-danger)";
  if (segment === "deep_experience_issue") return "var(--v4-secondary)";
  if (segment === "initial_positive") return "var(--v4-chart-secondary)";
  return "var(--v4-accent)";
}

function topicColor(topic: string): string {
  if (topic.includes("价格") || topic.includes("购买")) return "var(--v4-topic-price)";
  if (topic.includes("其他")) return "var(--v4-topic-other)";
  if (topic.includes("内容") || topic.includes("期待")) return "var(--v4-topic-content)";
  if (topic.includes("剧情") || topic.includes("文化")) return "var(--v4-topic-story)";
  if (topic.includes("性能") || topic.includes("优化")) return "var(--v4-topic-performance)";
  if (topic.includes("战斗") || topic.includes("体验")) return "var(--v4-topic-combat)";
  if (topic.includes("美术") || topic.includes("音乐")) return "var(--v4-topic-art)";
  return "var(--v4-topic-other)";
}

function segmentPointStyle(point: PlayerSegmentPoint): CSSProperties {
  const maxPlaytime = 55;
  const left = point.playtimeHours <= 10
    ? 10 + (Math.max(0, point.playtimeHours) / 10) * 34
    : 56 + (Math.min(maxPlaytime, point.playtimeHours) - 10) / (maxPlaytime - 10) * 34;
  const top = point.sentimentScore >= 0
    ? 45 - Math.min(1, point.sentimentScore) * 30
    : 55 + Math.min(1, Math.abs(point.sentimentScore)) * 30;
  const size = Math.min(34, Math.max(14, Math.sqrt(point.reviewCount) * 0.34));
  return {
    left: `${left}%`,
    top: `${top}%`,
    width: size,
    height: size,
    backgroundColor: pointTopicColor(point),
    borderColor: pointTopicColor(point),
  };
}

function pointTopicColor(point: PlayerSegmentPoint): string {
  if (/性能|配置|安装|崩溃|卡顿/.test(point.topic)) return "#38bdf8";
  if (/战斗|玩法|地图|引导/.test(point.topic)) return "#f97316";
  if (/剧情|文化|本地化|翻译/.test(point.topic)) return "#a78bfa";
  if (/美术|音乐/.test(point.topic)) return "#34d399";
  if (/价格|购买|退款/.test(point.topic)) return "#facc15";
  if (/内容|期待|素材/.test(point.topic)) return "#fb7185";
  if (point.polarity === "negative") return "#fb7185";
  if (point.polarity === "positive") return "#34d399";
  return "#94a3b8";
}
function QuadrantCard({ item, selected }: { item: V4Quadrant; selected?: boolean }) {
  const segmentId = item.id === "future" ? undefined : item.id;
  const meta = segmentId ? getPlayerSegmentMeta(segmentId) : undefined;
  return (
    <article className={cn("v4-quadrant-card", meta && `is-${meta.className}`, selected && "is-selected")} title={item.action}>
      <div className="v4-quadrant-head"><strong>{item.title}</strong><StatusChip source={item.source}>{item.count.toLocaleString("zh-CN")} 条</StatusChip></div>
      <p>{item.subtitle} · {item.playtimeLabel} · {item.sentimentLabel}</p>
      <p>{item.strategy}</p>
      <div className="v4-settings-tags">
        <TagChip tag={getV4Tag("source", item.source)} />
        {meta ? <TagChip tag={getV4Tag("priority", meta.priority)} /> : null}
        {item.topTopics[0] ? <TagChip tag={getV4Tag("category", item.topTopics[0])} /> : null}
        {meta ? <TagChip tag={getV4Tag("workflow", meta.primaryRoute)} /> : null}
      </div>
      <small>Owner：{item.ownerRole} · Top 主题：{item.topTopics.join(" / ")}</small>
    </article>
  );
}

function DataQualityCard({ project }: { project: V4ProjectConfig }) {
  return (
    <GlassCard className="v4-workspace-card v4-workspace-card-xl v4-data-quality-card" tone="slate">
      <PanelHeader eyebrow="Data Quality" title="数据质量与边界" chips={<StatusChip source={project.lifecycle === "launched" ? "real" : "future"} />} />
      <InfoList items={project.analytics.qualityNotes.map((item) => ({ title: item.title, detail: item.detail, source: item.source }))} />
    </GlassCard>
  );
}

type MarketingMetric = {
  title: string;
  value: string;
  detail: string;
  tone: V4Tone;
  source: V4SourceType;
  sourceLabel?: string;
};

type MarketingCurvePoint = {
  label: string;
  sales: number;
  marketing: number;
  note?: string;
  source: V4SourceType;
};

function getMarketingMetrics(project: V4ProjectConfig): MarketingMetric[] {
  if (project.id === "wukong") {
    return [
      { title: "公开销量锚点", value: "1000 万+", detail: "Game Science 官方公告经媒体转述：发售三日全平台销量超过 1000 万份。", tone: "gold", source: "public", sourceLabel: "公开参考" },
      { title: "两周销量参考", value: "1800 万+", detail: "Bloomberg 采访 Hero Games 投资人披露的两周销量量级，仅作外部参考。", tone: "gold", source: "public", sourceLabel: "公开参考" },
      { title: "Steam 峰值在线", value: "241.6 万", detail: "SteamDB 记录的 Steam 同时在线峰值，用于热度锚点。", tone: "jade", source: "public", sourceLabel: "公开参考" },
      { title: "评论样本", value: project.kpis.find((item) => item.key === "sample")?.value ?? "--", detail: `${v4WukongSampleProvenance.sourceName}；聚合统计 ${v4WukongSampleProvenance.aggregateReviewCount.toLocaleString("zh-CN")} 条，明细追溯样本 ${v4WukongSampleProvenance.detailReviewCount.toLocaleString("zh-CN")} 条，用于玩家反馈分析。`, tone: "cyan", source: "real", sourceLabel: "真实样本" },
      { title: "愿望单 / 投放", value: "待接入", detail: "需要 Steamworks、广告平台、渠道台账和内部营销系统接入。", tone: "slate", source: "future", sourceLabel: "未来接入" },
    ];
  }

  return [
    { title: "愿望单趋势", value: "待接入", detail: "预发行项目不展示悟空销量或评论；愿望单需未来接入平台/内部数据。", tone: "red", source: "future", sourceLabel: "未来接入" },
    { title: "媒体/KOL 储备", value: "Mock 72%", detail: "用于演示媒体 Brief、KOL 选题和素材准备度。", tone: "gold", source: "mock", sourceLabel: "Mock演示" },
    { title: "外部声量指数", value: "Mock 68", detail: "基于预发行外部信号的结构演示，不代表真实市场热度。", tone: "purple", source: "mock", sourceLabel: "Mock演示" },
    { title: "平台商店资产", value: "未来接入", detail: "需接入商店页、愿望单、区域渠道和发行排期。", tone: "cyan", source: "future", sourceLabel: "未来接入" },
  ];
}

function getMarketingCurve(project: V4ProjectConfig): MarketingCurvePoint[] {
  if (project.id === "wukong") {
    return [
      { label: "08-20", sales: 450, marketing: 94, source: "mock", note: "首日销量/声量为公开信息锚点之间的 Mock 拟合，不作为真实销售台账。" },
      { label: "08-23", sales: 1000, marketing: 100, source: "public", note: "公开参考锚点：发售三日销量超过 1000 万份。" },
      { label: "08-30", sales: 1460, marketing: 86, source: "mock", note: "公开锚点之间的拟合曲线，用于展示营销节奏。" },
      { label: "09-04", sales: 1800, marketing: 74, source: "public", note: "公开参考锚点：Bloomberg 报道两周销量约 1800 万份。" },
      { label: "09-20", sales: 2000, marketing: 62, source: "mock", note: "20M+ 作为后续公开讨论量级的 Mock 曲线延展，需复核来源后才能转为公开参考。" },
    ];
  }

  return [
    { label: "T-18月", sales: 22, marketing: 18, source: "mock", note: "预发行愿望单指数 Mock，用于展示未来接入结构。" },
    { label: "T-12月", sales: 38, marketing: 31, source: "mock", note: "媒体/KOL 预热声量演示。" },
    { label: "T-9月", sales: 51, marketing: 46, source: "future", note: "未来接入平台愿望单、商店页访问和渠道投放。" },
    { label: "T-6月", sales: 67, marketing: 62, source: "future", note: "未来接入媒体 Brief、KOL 台账和地区渠道。" },
    { label: "T-3月", sales: 82, marketing: 79, source: "mock", note: "预发行冲刺期 Mock 预测，不代表真实业务结论。" },
  ];
}

function getPublishingBriefItems(project: V4ProjectConfig, contentActions: V4ActionItem[]): Array<{ title: string; detail: string; source: V4SourceType }> {
  const actionItems = contentActions.slice(0, 2).map((item) => ({
    title: item.finding,
    detail: `${item.action} 下一步：${item.nextStep}`,
    source: item.sourceType,
  }));

  const wukongItems: Array<{ title: string; detail: string; source: V4SourceType }> = [
    { title: "平台商店资产复核", detail: "整理 Steam / 主机商店页短描述、截图、预告片顺序和版本说明，作为商店页更新 Brief。", source: "mock" },
    { title: "区域发行伙伴同步包", detail: "为海外发行伙伴准备口碑亮点、性能说明、FAQ 口径和素材授权边界。", source: "mock" },
    { title: "媒体复盘问答清单", detail: "围绕性能反馈、配置建议、补丁进度和内容亮点准备媒体问答，不承诺未验证指标。", source: "derived" },
    { title: "平台活动素材占位", detail: "未来接入折扣节、商店推荐位、平台活动日历和转化数据后生成活动 Brief。", source: "future" },
  ];

  const zhongkuiItems: Array<{ title: string; detail: string; source: V4SourceType }> = [
    { title: "首曝后媒体 Follow-up", detail: "Mock：整理题材解释、核心卖点、主视觉素材和采访禁区，供发行团队统一外部沟通。", source: "mock" },
    { title: "平台商店页准备清单", detail: "未来接入愿望单、商店页访问、地区评级、主机平台素材规格和上线排期。", source: "future" },
    { title: "区域发行风险提示", detail: "Mock：同步文化理解、翻译口径、年龄评级和区域渠道差异，避免过早形成确定性承诺。", source: "mock" },
    { title: "媒体/KOL 资产台账", detail: "未来接入 Press Kit 下载、预告片授权、KOL 合作状态和素材审核流。", source: "future" },
  ];

  return [...actionItems, ...(project.id === "wukong" ? wukongItems : zhongkuiItems)].slice(0, 6);
}

function getExternalSignalSections(project: V4ProjectConfig): Array<{ eyebrow: string; title: string; tone: V4Tone; route?: V4NavKey; actionLabel?: string; items: Array<{ title: string; detail: string; source: V4SourceType }> }> {
  const marketSignals = project.signals.filter((item) => item.category === "market" || item.category === "publishing");
  const communitySignals = project.signals.filter((item) => item.category === "community" || item.category === "content");
  const techSignals = project.signals.filter((item) => item.category === "tech" || item.category === "policy" || item.category === "risk");
  const primaryIssue = project.issues[0];
  const primaryAction = project.actions.find((item) => item.routeKey === "content") ?? project.actions[0];

  return [
    {
      eyebrow: "Industry News",
      title: "行业新闻",
      tone: "purple",
      route: "signals",
      items: (marketSignals.length ? marketSignals : project.signals).slice(0, 3).map((item) => ({ title: item.title, detail: `${item.source} · ${item.impact} · 建议：${item.action}`, source: item.sourceType })),
    },
    {
      eyebrow: "Competitor / Market",
      title: "竞品动态",
      tone: "slate",
      items: project.id === "wukong"
        ? [
          { title: "同类单机买断制产品热度对照", detail: "仅用于市场环境扫描，暂未接入竞品销量、投放或地区渠道明细。", source: "future" },
          { title: "Steam 热销榜 / 峰值在线对照", detail: "建议未来接入 Steam Web API、SteamDB、Gamalytic 或内部竞品监控表。", source: "future" },
        ]
        : [
          { title: "预发行竞品窗口", detail: "Mock 演示：需要关注同档期动作游戏、主机平台档期和媒体评测窗口。", source: "mock" },
          { title: "题材理解风险对照", detail: "建议建立竞品表达方式、文化解释成本和地区舆情风险样本。", source: "future" },
        ],
    },
    {
      eyebrow: "Platform Event",
      title: "平台活动",
      tone: "gold",
      route: "content",
      actionLabel: "生成 Brief",
      items: [
        { title: primaryAction?.finding ?? "平台活动 Brief", detail: primaryAction ? `${primaryAction.action} 下一步：${primaryAction.nextStep}` : "未来接入平台活动、折扣节奏和商店页推荐位。", source: primaryAction?.sourceType ?? "future" },
        ...marketSignals.slice(0, 2).map((item) => ({ title: item.source, detail: `${item.title} · ${item.action}`, source: item.sourceType })),
      ],
    },
    {
      eyebrow: "KOL / Community",
      title: "KOL / 社区热点",
      tone: "jade",
      route: "content",
      actionLabel: "内容管理",
      items: (communitySignals.length ? communitySignals : project.signals).slice(0, 3).map((item) => ({ title: item.title, detail: `${item.impact} · Owner：${item.ownerRole}`, source: item.sourceType })),
    },
    {
      eyebrow: "Related Team / Issue",
      title: "关联团队与问题",
      tone: "cyan",
      route: "issues",
      actionLabel: "问题工单",
      items: [
        { title: primaryIssue?.title ?? "待关联 Issue", detail: primaryIssue ? `${primaryIssue.owner} · ${primaryIssue.evidence}` : "暂无关联问题。", source: primaryIssue?.source ?? "mock" },
        ...techSignals.slice(0, 2).map((item) => ({ title: item.ownerRole, detail: `${item.title} · ${item.action}`, source: item.sourceType })),
      ],
    },
  ];
}

function getPublishingContentSections(project: V4ProjectConfig, contentActions: V4ActionItem[], contentReports: V4ReportItem[], contentSignals: V4ExternalSignal[]): Array<{ eyebrow: string; title: string; tone: V4Tone; route?: V4NavKey; routeLabel?: string; items: Array<{ title: string; detail: string; source: V4SourceType }> }> {
  const contentOpportunity = contentReports[0] ?? project.reports.find((item) => item.kind === "opportunity");
  const faqActions = contentActions.filter((item) => /FAQ|解释|社区|客服|文化/.test(`${item.finding} ${item.action} ${item.nextStep}`));
  const kolActions = contentActions.filter((item) => /KOL|UGC|Brief|媒体|素材|传播/.test(`${item.finding} ${item.action} ${item.nextStep}`));
  const faqSupplements: Array<{ title: string; detail: string; source: V4SourceType }> = project.id === "wukong"
    ? [
      { title: "性能与配置 FAQ", detail: "Mock：把最低配置、推荐配置、补丁验证状态和常见崩溃排查整理成客服与社区可复用口径。", source: "mock" },
      { title: "退款/购买预期边界", detail: `${v4WukongSampleProvenance.sourceName} 评论只能说明样本反馈，FAQ 中不能推断退款、销量或留存影响。`, source: "derived" },
      { title: "平台版本差异说明", detail: "未来接入 Steamworks、主机平台构建和客服工单后补充版本差异。", source: "future" },
    ]
    : [
      { title: "世界观关键词 FAQ", detail: "Mock：提前准备核心概念、题材灵感、视觉风格和误读风险说明。", source: "mock" },
      { title: "预发行信息边界", detail: "未公布玩法、配置、价格和上线节奏不得写成确定结论。", source: "future" },
      { title: "地区本地化问答", detail: "未来接入本地化、评级、平台审核和地区发行伙伴反馈。", source: "future" },
    ];
  const kolSupplements: Array<{ title: string; detail: string; source: V4SourceType }> = [
    { title: "核心玩家长视频选题", detail: "Mock：适合做 Boss 攻略、战斗系统复盘、音乐美术解析和版本变化观察。", source: "mock" },
    { title: "海外创作者素材包", detail: "未来接入 KOL 台账、地区渠道、授权素材和投放排期。", source: "future" },
    { title: "社区高赞主题复用", detail: `基于公开社区热点和 ${v4WukongSampleProvenance.sourceName} 正向主题筛选内容角度，发布前需人工复核。`, source: project.id === "wukong" ? "derived" : "mock" },
  ];
  const mediaSupplements: Array<{ title: string; detail: string; source: V4SourceType }> = [
    { title: "媒体评测问答包", detail: "Mock：准备核心卖点、可引用素材、禁用说法、技术边界和采访负责人。", source: "mock" },
    { title: "平台合作 Brief", detail: "未来接入主机平台、PC 商店、地区发行伙伴和活动日历后输出合作 Brief。", source: "future" },
    { title: "公开口碑引用边界", detail: "公开参考只能用于外部环境描述，不能包装为官方销售或内部经营结论。", source: "public" },
  ];
  const ugcSupplements: Array<{ title: string; detail: string; source: V4SourceType }> = project.id === "wukong"
    ? [
      { title: "二创素材授权清单", detail: "Mock：明确截图、音乐、Boss 名称、剧情片段和 Logo 使用边界。", source: "mock" },
      { title: "攻略内容征集", detail: "基于高时长正向评论主题，筛选战斗体验、剧情文化和地图探索候选。", source: "derived" },
      { title: "社区挑战活动", detail: "未来接入社区活动报名、投稿、审核和奖励发放数据。", source: "future" },
    ]
    : [
      { title: "首曝素材二创模板", detail: "Mock：围绕主视觉、世界观关键词和预告片镜头准备安全可用素材。", source: "mock" },
      { title: "愿望单转化内容", detail: "未来接入商店页访问、愿望单变化和地区渠道数据后再判断内容节奏。", source: "future" },
      { title: "社区解读引导", detail: "Mock：为题材理解成本较高的讨论准备温和解释口径。", source: "mock" },
    ];

  return [
    {
      eyebrow: "FAQ Draft",
      title: "FAQ 草案",
      tone: "gold",
      route: "issues",
      routeLabel: "关联问题",
      items: [
        ...(faqActions.length ? faqActions : contentActions).slice(0, 2).map((item) => ({ title: item.finding, detail: `${item.sourceCommentExcerpt} 建议草案：${item.action}`, source: item.sourceType })),
        ...faqSupplements,
      ],
    },
    {
      eyebrow: "KOL Topics",
      title: "KOL 选题",
      tone: "purple",
      route: "signals",
      routeLabel: "外部信号",
      items: [
        ...(kolActions.length ? kolActions : contentActions).slice(0, 2).map((item) => ({ title: item.finding, detail: `${item.nextStep} Owner：${item.ownerRole}`, source: item.sourceType })),
        ...kolSupplements,
      ],
    },
    {
      eyebrow: "Media Brief",
      title: "媒体 Brief",
      tone: "red",
      route: "report",
      routeLabel: "管理摘要",
      items: [
        { title: contentOpportunity?.title ?? "媒体 Brief 候选", detail: contentOpportunity ? `${contentOpportunity.summary} 建议：${contentOpportunity.action}` : "未来接入媒体台账和素材审批状态。", source: contentOpportunity?.source ?? "future" },
        ...contentSignals.slice(0, 2).map((item) => ({ title: item.title, detail: `${item.impact} · ${item.action}`, source: item.sourceType })),
        ...mediaSupplements,
      ],
    },
    {
      eyebrow: "UGC / Community",
      title: "UGC 建议",
      tone: "jade",
      route: "feedback",
      routeLabel: project.disabledModules.feedback ? undefined : "玩家反馈",
      items: project.id === "wukong"
        ? [
          { title: "核心口碑用户素材池", detail: "从高时长正向评论筛选剧情文化、美术音乐和战斗体验主题，人工复核后转为 UGC / 攻略候选。", source: "derived" },
          ...kolActions.slice(0, 2).map((item) => ({ title: item.finding, detail: item.nextAction, source: item.sourceType })),
          ...ugcSupplements,
        ]
        : [
          { title: "预发行 UGC 候选", detail: "未接入真实玩家反馈，仅可基于公开素材、媒体 Brief 和未来社区反馈生成 Mock 候选。", source: "future" },
          ...contentSignals.slice(0, 2).map((item) => ({ title: item.title, detail: item.action, source: item.sourceType })),
          ...ugcSupplements,
        ],
    },
    {
      eyebrow: "Opportunity",
      title: "传播机会 / 内容素材机会",
      tone: "accent",
      route: "signals",
      routeLabel: "外部信号",
      items: [
        ...(contentSignals.length ? contentSignals : project.signals).slice(0, 3).map((item) => ({ title: item.title, detail: `${item.impact} · 建议：${item.action}`, source: item.sourceType })),
        { title: "商店页活动素材机会", detail: "Mock：围绕折扣节点、版本修复、攻略内容和玩家口碑准备商店页胶囊图/短视频素材。", source: "mock" },
        { title: "地区发行节奏机会", detail: "未来接入地区渠道、代理商反馈、媒体日历和 KOL 合作状态后再排序。", source: "future" },
      ],
    },
  ];
}

function buildRaciScenarios(project: V4ProjectConfig): RaciScenario[] {
  if (project.id === "zhongkui") {
    return [
      {
        id: "zk-culture-risk",
        title: "文化理解风险复核",
        trigger: "题材解释、世界观关键词和本地化边界需要统一口径",
        output: "世界观说明 FAQ + 本地化风险清单",
        source: "mock",
        roles: { 制作负责人: "A", 内容负责人: "R", 策划负责人: "C", 美术负责人: "C", 发行负责人: "C", 技术负责人: "I" },
        steps: [
          { label: "信号进入", role: "内容负责人", detail: "汇总社区讨论、媒体问题和误读风险样本。", tone: "purple" },
          { label: "口径复核", role: "策划 / 美术", detail: "确认世界观表达、视觉素材和禁用说法。", tone: "cyan" },
          { label: "审批发布", role: "制作负责人", detail: "确认对外版本，并同步发行 Brief。", tone: "gold" },
          { label: "沉淀复盘", role: "发行负责人", detail: "记录问题、话术和后续验证节点。", tone: "accent" },
        ],
      },
      {
        id: "zk-media-brief",
        title: "媒体 / KOL Brief 准备",
        trigger: "预热素材窗口临近，Press Kit、KOL 选题和采访口径需要排期",
        output: "媒体 Brief + KOL 选题池 + 素材授权边界",
        source: "future",
        roles: { 制作负责人: "A", 发行负责人: "R", 美术负责人: "C", 内容负责人: "C", 策划负责人: "I", 技术负责人: "I" },
        steps: [
          { label: "素材盘点", role: "美术负责人", detail: "确认主视觉、截图、预告片和可公开素材。", tone: "jade" },
          { label: "Brief 编排", role: "发行负责人", detail: "组织媒体包、KOL 选题和地区发行节奏。", tone: "purple" },
          { label: "内容复核", role: "内容负责人", detail: "校验文化解释、剧情透露和禁用表述。", tone: "cyan" },
          { label: "周报同步", role: "制作负责人", detail: "确认风险、Owner 和下次复核时间。", tone: "gold" },
        ],
      },
      {
        id: "zk-release-gate",
        title: "预发行 Release Gate",
        trigger: "开发里程碑、构建健康、外部测试和平台材料需要统一状态",
        output: "阶段 Gate 清单 + 阻塞项 + 下版本输入",
        source: "mock",
        roles: { 制作负责人: "A", 技术负责人: "R", 策划负责人: "C", 发行负责人: "C", 美术负责人: "I", 内容负责人: "I" },
        steps: [
          { label: "构建复核", role: "技术负责人", detail: "汇总 CI、QA、平台构建和兼容风险。", tone: "cyan" },
          { label: "体验校验", role: "策划负责人", detail: "确认可公开玩法边界和测试关注点。", tone: "purple" },
          { label: "发布准备", role: "发行负责人", detail: "同步商店页、媒体窗口和平台活动依赖。", tone: "gold" },
          { label: "进入复盘", role: "制作负责人", detail: "把阻塞项沉淀到版本时间线与复盘。", tone: "accent" },
        ],
      },
    ];
  }

  return [
    {
      id: "wk-performance-review",
      title: "性能负评复核",
      trigger: "低配卡顿、崩溃、配置体验和补丁反馈集中出现",
      output: "技术验证清单 + 社区 FAQ 边界 + 版本复盘项",
      source: "derived",
      roles: { 制作负责人: "A", 技术负责人: "R", 数据负责人: "C", 策划负责人: "C", 社区负责人: "I", 发行负责人: "I" },
      steps: [
        { label: "证据聚合", role: "数据负责人", detail: `从 ${v4WukongSampleProvenance.sourceName} 明细样本和主题分布提取性能线索。`, tone: "jade" },
        { label: "技术复核", role: "技术负责人", detail: "验证配置、帧率、崩溃和补丁反馈边界。", tone: "cyan" },
        { label: "优先级确认", role: "制作负责人", detail: "确定是否进入补丁验证和版本复盘。", tone: "gold" },
        { label: "对外口径", role: "社区 / 发行", detail: "生成 FAQ、公告边界和后续观察点。", tone: "purple" },
      ],
    },
    {
      id: "wk-first-hour",
      title: "首小时体验流失",
      trigger: "0-10h 负向反馈集中在战斗、引导、价格购买和性能感受",
      output: "首小时 Issue 拆分 + 客服/社区答复边界",
      source: "derived",
      roles: { 制作负责人: "A", 策划负责人: "R", 技术负责人: "C", 数据负责人: "C", 社区负责人: "C", 发行负责人: "I" },
      steps: [
        { label: "分层识别", role: "数据负责人", detail: "按时长、情绪和主题筛选早期体验样本。", tone: "jade" },
        { label: "玩法拆解", role: "策划负责人", detail: "拆分引导、Boss 难度、操作和购买预期问题。", tone: "purple" },
        { label: "技术协同", role: "技术负责人", detail: "确认性能问题是否放大了首小时体验。", tone: "cyan" },
        { label: "复盘沉淀", role: "制作负责人", detail: "把结论写入问题与工单中心和周会纪要。", tone: "gold" },
      ],
    },
    {
      id: "wk-content-asset",
      title: "口碑内容资产化",
      trigger: "核心口碑用户、剧情文化、美术音乐和攻略讨论出现正向素材",
      output: "UGC 选题池 + 媒体 Brief + 社区内容候选",
      source: "derived",
      roles: { 发行负责人: "A", 社区负责人: "R", 数据负责人: "C", 策划负责人: "C", 制作负责人: "I", 技术负责人: "I" },
      steps: [
        { label: "机会发现", role: "数据负责人", detail: "从高时长正向样本筛选可复用主题。", tone: "jade" },
        { label: "内容筛选", role: "社区负责人", detail: "整理攻略、UGC、剧情文化和玩家解释素材。", tone: "accent" },
        { label: "发行包装", role: "发行负责人", detail: "转化为 KOL 选题、媒体 Brief 和活动素材。", tone: "gold" },
        { label: "边界复核", role: "策划负责人", detail: "确认剧透、措辞和授权边界。", tone: "purple" },
      ],
    },
  ];
}

function inferRaciRole(scenario: RaciScenario, owner: V4Owner): RaciRole {
  if (owner.collaborators.some((role) => scenario.roles[role] === "R" || scenario.roles[role] === "A")) return "C";
  return "I";
}

function getTeamReviewSections(project: V4ProjectConfig, owners: V4Owner[], actions: V4ActionItem[], issues: V4Issue[]): Array<{ eyebrow: string; title: string; tone: V4Tone; items: Array<{ title: string; detail: string; source: V4SourceType }> }> {
  const selectedRoleText = owners.map((owner) => owner.role).join(" / ") || "全部团队";
  const blockers = actions.filter((item) => item.blocker && item.blocker !== "无明确阻塞").slice(0, 4);
  const statusItems = Object.entries(v4TagLabels.status)
    .map(([status, label]) => ({ status: status as V4IssueStatus, label, count: actions.filter((item) => item.status === status).length }))
    .filter((item) => item.count > 0)
    .slice(0, 5);

  return [
    {
      eyebrow: "Issue Count",
      title: "各团队当前问题数",
      tone: "cyan",
      items: owners.map((owner) => ({
        title: owner.role,
        detail: `${owner.tasks} 项任务 · 完成率 ${owner.progress}% · ${v4TagLabels.ownerStatus[owner.status]}`,
        source: project.lifecycle === "launched" ? "derived" : "mock",
      })),
    },
    {
      eyebrow: "Blockers",
      title: "问题阻塞项",
      tone: "red",
      items: blockers.length ? blockers.map((item) => ({ title: item.finding, detail: `${item.blocker} · 下一步：${item.nextAction}`, source: item.sourceType })) : [{ title: selectedRoleText, detail: "当前筛选团队暂无明确阻塞，继续按工单状态推进。", source: "mock" }],
    },
    {
      eyebrow: "Status",
      title: "问题状态",
      tone: "gold",
      items: statusItems.length ? statusItems.map((item) => ({ title: item.label, detail: `${item.count} 张工单处于该状态。`, source: "derived" })) : [{ title: "暂无状态分布", detail: "需要接入任务系统后展示真实状态分布。", source: "future" }],
    },
    {
      eyebrow: "Collaboration",
      title: "协作建议",
      tone: "purple",
      items: [
        { title: "跨团队协作", detail: `${selectedRoleText} 需要围绕证据链、Owner、截止时间和复盘输出同步优先级。`, source: project.lifecycle === "launched" ? "derived" : "mock" },
        ...issues.slice(0, 3).map((issue) => ({ title: issue.title, detail: `${issue.owner} 牵头 · ${issue.nextStep ?? issue.action}`, source: issue.source })),
      ],
    },
    {
      eyebrow: "Meeting Notes",
      title: "跨团队会议纪要",
      tone: "slate",
      items: [
        { title: "周会纪要", detail: "同步高优先级问题、阻塞项、责任团队和下次复核时间；Mock 状态需标注为流程演示。", source: "mock" },
        { title: "月度复盘", detail: "沉淀问题来源、处理时效、证据质量、Brief 输出和数据边界改进项。", source: "mock" },
      ],
    },
    {
      eyebrow: "Review Archive",
      title: "复盘沉淀",
      tone: "accent",
      items: project.reports.filter((item) => item.kind === "review" || item.kind === "action").map((item) => ({ title: item.title, detail: `${item.summary} 建议：${item.action}`, source: item.source })).slice(0, 4),
    },
  ];
}

function getDataAssetSections(project: V4ProjectConfig): Array<{ eyebrow: string; title: string; tone: V4Tone; items: Array<{ title: string; detail: string; source: V4SourceType }> }> {
  return [
    {
      eyebrow: "Data Catalog",
      title: "Data Catalog",
      tone: "cyan",
      items: [
        { title: "原始数据源", detail: project.id === "wukong" ? `${v4WukongSampleProvenance.sourceName}；平台 ${v4WukongSampleProvenance.platform}；聚合统计覆盖 ${v4WukongSampleProvenance.aggregateDateRange}。` : "预发行项目不可复用悟空评论样本。", source: project.id === "wukong" ? "real" : "future" },
        { title: "聚合统计样本", detail: project.id === "wukong" ? `${v4WukongSampleProvenance.aggregateReviewCount.toLocaleString("zh-CN")} 条评论；推荐 ${v4WukongSampleProvenance.recommendedCount.toLocaleString("zh-CN")}，不推荐 ${v4WukongSampleProvenance.notRecommendedCount.toLocaleString("zh-CN")}，推荐率 ${v4WukongSampleProvenance.recommendRate.toFixed(2)}%；平均时长 ${v4WukongSampleProvenance.avgPlaytime}h，中位 ${v4WukongSampleProvenance.medianPlaytime}h，最大 ${v4WukongSampleProvenance.maxPlaytime}h。` : "钟馗预发行阶段无上线后评论聚合统计。", source: project.id === "wukong" ? "real" : "future" },
        { title: "可追溯明细样本", detail: project.id === "wukong" ? `${v4WukongSampleProvenance.detailReviewCount.toLocaleString("zh-CN")} 条明细评论，覆盖 ${v4WukongSampleProvenance.detailDateRange}；字段：${v4WukongSampleProvenance.fields}。用户字段仅用于样本统计和去重，不在 UI 暴露用户链接或敏感账号。` : "钟馗需未来接入试玩反馈、媒体试玩、社区问卷或正式上线评论后启用。", source: project.id === "wukong" ? "real" : "future" },
        { title: "External Signal Radar", detail: "外部信号、行业新闻、平台活动、KOL / 社区热点用于环境扫描，不替代内部业务结论。", source: project.id === "wukong" ? "public" : "future" },
        { title: "ActionTicket 数据契约", detail: "每张工单保留 sourceIssueId、sourceInsightId、评论/证据摘录、Owner、状态、下一步和关联路由。", source: "derived" },
      ],
    },
    {
      eyebrow: "Data Quality",
      title: "Data Quality",
      tone: "slate",
      items: project.analytics.qualityNotes.map((item) => ({ title: item.title, detail: item.detail, source: item.source })),
    },
    {
      eyebrow: "Future Integrations",
      title: "Future Integrations",
      tone: "gold",
      items: [
        { title: "营销与愿望单", detail: "接入 Steamworks、广告平台、平台活动、地区渠道和愿望单数据后，替换当前 Mock 曲线。", source: "future" },
        { title: "项目管理 / 工单系统", detail: "接入内部任务状态、截止时间、Owner 和复盘结果后，替换当前 Mock 状态。", source: "future" },
        { title: "客服 / 社区 / 媒体台账", detail: "接入客服工单、社媒舆情、媒体/KOL 台账和代理商反馈。", source: "future" },
      ],
    },
    {
      eyebrow: "Method",
      title: "方法说明",
      tone: "accent",
      items: [
        { title: "玩家反馈分析", detail: "基于评论主题、推荐状态、游戏时长和四象限分层，只能支持方向性判断。", source: "derived" },
        { title: "公开销售/热度参考", detail: "公开销量和 Steam 峰值只用于外部参考，不等同于内部销售、退款、留存或 ROI。", source: "public" },
        { title: "预发行项目边界", detail: "钟馗不展示悟空玩家评论、推荐率、游戏时长、玩家四象限真实数据或上线后负评工单。", source: "future" },
      ],
    },
  ];
}

function FilterDropdown({ label, summary, options, selected, open, onOpenChange, onToggle, onClear }: { label: string; summary: string; options: Array<{ value: string; label: string }>; selected: readonly string[]; open: boolean; onOpenChange: (open: boolean) => void; onToggle: (value: string) => void; onClear: () => void }) {
  return (
    <div className="v4-status-filter">
      <button type="button" className="v4-filter-select" onClick={() => onOpenChange(!open)} aria-expanded={open}>
        <span><small>{label}</small><strong>{summary}</strong></span>
        <V4Icon name="chevron" className="v4-icon" />
      </button>
      {open ? (
        <div className="v4-filter-menu" role="menu">
          <button type="button" className={cn("v4-filter-option", selected.length === 0 && "is-selected")} onClick={onClear}>
            <span className="v4-filter-check">{selected.length === 0 ? "✓" : ""}</span>
            <span>全部{label}</span>
          </button>
          {options.map((option) => (
            <button key={option.value} type="button" className={cn("v4-filter-option", selected.includes(option.value) && "is-selected")} onClick={() => onToggle(option.value)}>
              <span className="v4-filter-check">{selected.includes(option.value) ? "✓" : ""}</span>
              <span>{option.label}</span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function IssueWorkspace({ project, selectedIssue, selectedActionId, activeRoleOwner, selectedSegment, onIssueSelect, onOpen, onActionOpen }: { project: V4ProjectConfig; selectedIssue: V4Issue; selectedActionId: string; activeRoleOwner?: V4Owner; selectedSegment: "全部" | V4PlayerSegmentId; onIssueSelect: (id: string) => void; onOpen: (view: V4NavKey) => void; onActionOpen: (actionId?: string) => void }) {
  const [selectedOwners, setSelectedOwners] = useState<string[]>([]);
  const [selectedPriorities, setSelectedPriorities] = useState<V4Priority[]>([]);
  const [selectedSeverities, setSelectedSeverities] = useState<V4Severity[]>([]);
  const [openFilter, setOpenFilter] = useState<"owner" | "priority" | "severity" | null>(null);
  const workflowRule = resolveIssueWorkflow(selectedIssue);
  const workflowDisabled = isIssueWorkflowDisabled(workflowRule.routeKey, project.disabledModules);
  const directRelatedActions = project.actions.filter((item) =>
    item.id === selectedIssue.relatedActionId ||
    item.relatedIssueId === selectedIssue.id ||
    item.sourceIssueId === selectedIssue.id,
  );
  const workflowRelatedActions = project.actions.filter((item) => item.routeKey === workflowRule.routeKey || item.workflowId === workflowRule.workflowId);
  const relatedActions = (directRelatedActions.length > 0 ? directRelatedActions : workflowRelatedActions).slice(0, 4);
  const relatedAction = relatedActions.find((item) => item.id === selectedActionId) ?? relatedActions[0];
  const relatedQuadrant = project.analytics.quadrants.find((item) => item.id === (selectedIssue.quadrantId ?? relatedAction?.relatedQuadrantId));
  const priorities: V4Priority[] = ["high", "medium", "low"];
  const severities: V4Severity[] = ["high", "medium", "low"];
  const segmentIssues = selectedSegment === "全部" ? project.issues : project.issues.filter((item) => {
    const action = project.actions.find((candidate) => candidate.relatedIssueId === item.id || candidate.id === item.relatedActionId);
    return item.quadrantId === selectedSegment || action?.relatedQuadrantId === selectedSegment;
  });
  const owners = Array.from(new Set(segmentIssues.map((item) => item.owner).filter(Boolean)));
  const visibleIssues = prioritizeByOwner(segmentIssues.filter((item) =>
    (selectedOwners.length === 0 || selectedOwners.includes(item.owner)) &&
    (selectedPriorities.length === 0 || selectedPriorities.includes(item.priority)) &&
    (selectedSeverities.length === 0 || selectedSeverities.includes(item.severity)),
  ), activeRoleOwner, issueOwnerText);
  const toggleOwner = (owner: string) => setSelectedOwners((current) => current.includes(owner) ? current.filter((item) => item !== owner) : [...current, owner]);
  const togglePriority = (priority: V4Priority) => setSelectedPriorities((current) => current.includes(priority) ? current.filter((item) => item !== priority) : [...current, priority]);
  const toggleSeverity = (severity: V4Severity) => setSelectedSeverities((current) => current.includes(severity) ? current.filter((item) => item !== severity) : [...current, severity]);
  const ownerSummary = selectedOwners.length === 0 ? "全部负责人" : `${selectedOwners.length} 个负责人`;
  const prioritySummary = selectedPriorities.length === 0 ? "全部优先级" : `${selectedPriorities.length} 个优先级`;
  const severitySummary = selectedSeverities.length === 0 ? "全部影响" : `${selectedSeverities.length} 个影响等级`;

  useEffect(() => {
    setSelectedOwners([]);
    setSelectedPriorities([]);
    setSelectedSeverities([]);
    setOpenFilter(null);
  }, [project.id, selectedSegment]);

  return (
    <div className="v4-workspace-grid v4-workspace-grid-wide v4-issue-workspace">
      <GlassCard className="v4-workspace-card" tone="red">
        <PanelHeader eyebrow="Issue List" title="问题列表" chips={<><StatusChip source={project.lifecycle === "launched" ? "derived" : "mock"} />{activeRoleOwner ? <StatusChip tone="cyan">{activeRoleOwner.role}</StatusChip> : null}</>} />
        <div className="v4-filter-toolbar">
          <FilterDropdown
            label="负责人"
            summary={ownerSummary}
            options={owners.map((owner) => ({ value: owner, label: owner }))}
            selected={selectedOwners}
            open={openFilter === "owner"}
            onOpenChange={(open) => setOpenFilter(open ? "owner" : null)}
            onToggle={toggleOwner}
            onClear={() => setSelectedOwners([])}
          />
          <FilterDropdown
            label="优先级"
            summary={prioritySummary}
            options={priorities.map((priority) => ({ value: priority, label: v4TagLabels.priority[priority] }))}
            selected={selectedPriorities}
            open={openFilter === "priority"}
            onOpenChange={(open) => setOpenFilter(open ? "priority" : null)}
            onToggle={(value) => togglePriority(value as V4Priority)}
            onClear={() => setSelectedPriorities([])}
          />
          <FilterDropdown
            label="影响等级"
            summary={severitySummary}
            options={severities.map((severity) => ({ value: severity, label: v4TagLabels.severity[severity] }))}
            selected={selectedSeverities}
            open={openFilter === "severity"}
            onOpenChange={(open) => setOpenFilter(open ? "severity" : null)}
            onToggle={(value) => toggleSeverity(value as V4Severity)}
            onClear={() => setSelectedSeverities([])}
          />
          <span className="v4-filter-summary">{visibleIssues.length} 个问题</span>
        </div>
        <div className="v4-workspace-list">
          {visibleIssues.map((item) => {
            const itemWorkflow = resolveIssueWorkflow(item);
            return (
              <button key={item.id} type="button" className={cn("v4-workspace-row", `v4-tone-${severityTone(item.severity)}`, selectedIssue.id === item.id && "is-selected", activeRoleOwner && ownerMatchesText(activeRoleOwner, issueOwnerText(item)) && "is-role-active")} onClick={() => onIssueSelect(item.id)} title="点击只选中 Issue 并显示详情，不直接跳转。">
                <span><strong>{item.title}</strong><small>{item.id} · {item.owner} · {v4TagLabels.status[item.status]}</small></span>
                <span className="v4-signal-tags">
                  <TagChip tag={getV4Tag("severity", item.severity)} />
                  <TagChip tag={getV4Tag("priority", item.priority)} />
                  <TagChip tag={getV4Tag("workflow", itemWorkflow.routeKey)} />
                  <TagChip tag={getV4Tag("source", item.source)} />
                </span>
              </button>
            );
          })}
          {visibleIssues.length === 0 ? <p className="v4-empty-state">当前四象限筛选下暂无关联问题，建议回到全部问题或进入玩家反馈样本继续复核。</p> : null}
        </div>
      </GlassCard>
      <GlassCard className="v4-workspace-card" tone="amber">
        <PanelHeader eyebrow="Issue Detail" title="问题详情" chips={<><TagChip tag={getV4Tag("category", selectedIssue.type)} /><TagChip tag={getV4Tag("status", selectedIssue.status)} /></>} />
        <div className="v4-detail-stack">
          <strong>{selectedIssue.id} · {selectedIssue.title}</strong>
          <p>{selectedIssue.detail}</p>
          {relatedAction ? (
            <div className="v4-review-evidence">
              <small>源评论 / 证据</small>
              <strong>{relatedAction.sourceCommentExcerpt}</strong>
              <p>{relatedAction.sourceReviewText}</p>
              <span>
                {[
                  relatedAction.sourceCommentId ? `评论 ID：${relatedAction.sourceCommentId}` : undefined,
                  relatedAction.sourceReviewMeta.recommendation ? `推荐状态：${relatedAction.sourceReviewMeta.recommendation}` : undefined,
                  relatedAction.sourceReviewMeta.playtimeHours !== undefined ? `游戏时长：${relatedAction.sourceReviewMeta.playtimeHours}h` : undefined,
                  relatedAction.sourceReviewMeta.topic ? `主题：${relatedAction.sourceReviewMeta.topic}` : undefined,
                ].filter(Boolean).join(" · ")}
              </span>
              <em>{relatedAction.sourceReviewMeta.dataBoundary}</em>
            </div>
          ) : null}
          <InfoList items={[
            { title: "证据链", detail: selectedIssue.evidence, source: selectedIssue.source },
            { title: "来源评论 / 证据摘录", detail: relatedAction?.sourceCommentExcerpt ?? "暂无关联评论摘录。", source: relatedAction?.sourceType ?? selectedIssue.source },
            { title: "源 Issue", detail: relatedAction?.sourceIssueId ?? selectedIssue.id, source: relatedAction?.sourceType ?? selectedIssue.source },
            { title: "源 Insight", detail: relatedAction?.sourceInsightId ?? "待补充", source: relatedAction?.sourceType ?? selectedIssue.source },
            { title: "关联图表", detail: selectedIssue.relatedChart ?? relatedAction?.relatedRoutes.analytics ?? "主题分布 / 问题分布 / 玩家四象限", source: "derived" },
            { title: "关联工作流", detail: `${workflowLabels[workflowRule.workflowId]}：${workflowRule.reason}`, source: selectedIssue.source },
            { title: "建议动作", detail: selectedIssue.action, source: selectedIssue.source },
            { title: "下一步", detail: selectedIssue.nextStep ?? relatedAction?.nextAction ?? "责任团队复核证据并更新状态。", source: selectedIssue.source },
          ]} showSource={false} />
          <div className="v4-settings-tags">
            <TagChip tag={getV4Tag("ownerRole", selectedIssue.owner)} />
            <TagChip tag={getV4Tag("workflow", workflowRule.routeKey)} />
            <TagChip tag={getV4Tag("source", selectedIssue.source)} />
          </div>
          <div className="v4-action-buttons">
            <button type="button" className="v4-inline-action" onClick={() => onOpen("analytics")}>查看证据图表</button>
            <button type="button" className="v4-inline-action" onClick={() => onOpen("owners")}>查看负责人</button>
            <button type="button" className="v4-inline-action" onClick={() => onActionOpen(relatedAction?.id)}>查看行动工单</button>
            <button type="button" className="v4-inline-action" onClick={() => !workflowDisabled && onOpen(workflowRule.routeKey)} disabled={Boolean(workflowDisabled)} title={workflowDisabled ?? workflowRule.reason}>{workflowDisabled ?? "进入关联工作流"}</button>
          </div>
        </div>
      </GlassCard>
      <GlassCard className="v4-workspace-card" tone={relatedQuadrant?.disabledReason ? "disabled" : "gold"} disabled={Boolean(relatedQuadrant?.disabledReason)}>
        <PanelHeader eyebrow="Quadrant Evidence" title="四象限来源" chips={<StatusChip source={relatedQuadrant?.source ?? "future"} />} />
        {relatedQuadrant && !relatedQuadrant.disabledReason ? <QuadrantCard item={relatedQuadrant} selected /> : <p className="v4-disabled-copy">{relatedQuadrant?.disabledReason ?? "当前 Issue 暂无玩家四象限来源。"}</p>}
      </GlassCard>
      <GlassCard className="v4-workspace-card" tone="accent">
        <PanelHeader eyebrow="Action Ticket" title="关联行动工单" action="工单列表" onAction={() => onActionOpen(relatedAction?.id)} />
        <RelatedActionTickets actions={relatedActions} selectedActionId={selectedActionId || relatedAction?.id} onSelect={onActionOpen} />
      </GlassCard>
      <div className="v4-merged-action-workbench">
        <ActionWorkbench project={project} selectedActionId={selectedActionId || relatedAction?.id || ""} activeRoleOwner={activeRoleOwner} onOpen={onOpen} />
      </div>
    </div>
  );
}
function RelatedActionTickets({ actions, selectedActionId, onSelect }: { actions: V4ActionItem[]; selectedActionId?: string; onSelect: (actionId?: string) => void }) {
  if (actions.length === 0) {
    return <p className="v4-empty-state">当前问题暂无直接关联工单。</p>;
  }

  return (
    <div className="v4-ticket-preview-list">
      {actions.map((item) => {
        const routeKey = routeForWorkflow(item.workflowId);
        return (
          <button key={item.id} type="button" className={cn("v4-ticket-preview", `v4-tone-${severityTone(item.severity)}`, item.id === selectedActionId && "is-selected")} onClick={() => onSelect(item.id)} title="点击后下方工单详情同步切换">
            <span className="v4-ticket-preview-head">
              <span>
                <strong>{item.id} · {item.finding}</strong>
                <small>{item.sourceIssueId} · {workflowLabels[item.workflowId]} · {item.dueLabel}</small>
              </span>
              <TagChip tag={getV4Tag("status", item.status)} />
            </span>
            <span className="v4-ticket-preview-body">{item.nextAction}</span>
            <span className="v4-signal-tags">
              <OwnerRoleChip role={item.ownerRole} />
              <TagChip tag={getV4Tag("priority", item.priority)} />
              <TagChip tag={getV4Tag("workflow", routeKey)} />
              <TagChip tag={getV4Tag("source", item.sourceType)} />
            </span>
          </button>
        );
      })}
      <p className="v4-ticket-preview-note">点击工单预览后，下方工单详情会同步展示完整证据、负责人、状态和下一步。</p>
    </div>
  );
}
const ticketStatusOptions: V4IssueStatus[] = ["pending", "assigned", "validating", "processing", "responded", "watching", "review", "closed"];

function ActionDetail({ item, onOpen }: { item: V4ActionItem; onOpen: (view: V4NavKey) => void }) {
  const routeKey = routeForWorkflow(item.workflowId);
  const [detailStatus, setDetailStatus] = useState<V4IssueStatus>(item.status);

  useEffect(() => {
    setDetailStatus(item.status);
  }, [item.id, item.status]);

  const sourceLabel = v4TagLabels.source[item.sourceType];
  const sourceKind = item.sourceType === "real" ? "真实评论证据" : item.sourceType === "derived" ? "Steam 样本派生证据" : item.sourceType === "mock" ? "Mock 演示证据" : item.sourceType === "future" ? "未来接入占位" : "公开参考信号";
  const reviewMeta = [
    item.sourceCommentId ? `评论 ID：${item.sourceCommentId}` : undefined,
    item.sourceReviewMeta.recommendation ? `推荐状态：${item.sourceReviewMeta.recommendation}` : undefined,
    item.sourceReviewMeta.playtimeHours !== undefined ? `游戏时长：${item.sourceReviewMeta.playtimeHours}h` : undefined,
    item.sourceReviewMeta.topic ? `主题：${item.sourceReviewMeta.topic}` : undefined,
    item.sourceReviewMeta.createdAt ? `日期：${item.sourceReviewMeta.createdAt}` : undefined,
  ].filter(Boolean).join(" · ");
  const projectLabel = item.projectId === "wukong" ? "黑神话：悟空" : "黑神话：钟馗";
  const actionFields = [
    { label: "工单 ID", value: item.id },
    { label: "关联对象", value: `${projectLabel} · Issue ${item.sourceIssueId}` },
    { label: "关联工作流", value: `${workflowLabels[item.workflowId]} · ${routeKey}` },
    { label: "负责人 / 状态", value: `${item.ownerRole} · ${v4TagLabels.status[detailStatus]} · ${item.dueLabel}` },
    { label: "优先级 / 影响", value: `${v4TagLabels.priority[item.priority]} · ${v4TagLabels.severity[item.severity]}` },
    { label: sourceKind, value: `${sourceLabel} · ${item.evidenceSource}` },
    { label: "源 Insight", value: item.sourceInsightId },
    { label: "关联图表 / 报告", value: [item.relatedRoutes.analytics, item.relatedReportId].filter(Boolean).join(" · ") || "待补充" },
  ];

  return (
    <div className="v4-action-detail">
      <article className={cn("v4-ticket-detail-card", `v4-tone-${severityTone(item.severity)}`)}>
        <header className="v4-ticket-detail-head">
          <span>
            <small>{item.id} · {workflowLabels[item.workflowId]}</small>
            <strong>{item.finding}</strong>
          </span>
          <span className="v4-ticket-status-control">
            <TagChip tag={getV4Tag("status", detailStatus)} />
            <label>
              <span>切换状态</span>
              <select
                value={detailStatus}
                onChange={(event) => setDetailStatus(event.target.value as V4IssueStatus)}
                aria-label="切换工单状态"
              >
                {ticketStatusOptions.map((status) => (
                  <option key={status} value={status}>{v4TagLabels.status[status]}</option>
                ))}
              </select>
            </label>
          </span>
        </header>
        <div className="v4-ticket-field-grid">
          {actionFields.map((field) => (
            <span key={field.label} className="v4-ticket-field">
              <small>{field.label}</small>
              <strong>{field.value}</strong>
            </span>
          ))}
        </div>
        <section className="v4-ticket-evidence-block">
          <small>{item.sourceType === "real" ? "评论 / 证据追溯" : "证据追溯"}</small>
          <strong>{item.sourceCommentExcerpt}</strong>
          <p>{item.sourceReviewText}</p>
          <span>{reviewMeta || `${sourceLabel} · ${item.category}`}</span>
          <em>{item.sourceReviewMeta.dataBoundary}</em>
        </section>
        <section className="v4-ticket-judgment-block">
          <span><small>判断</small><strong>{item.judgment}</strong></span>
          <span><small>执行动作</small><strong>{item.action}</strong></span>
          <span><small>下一步</small><strong>{item.nextAction}</strong></span>
          <span><small>当前阻塞</small><strong>{item.blocker}</strong></span>
          <span><small>复盘输出</small><strong>{item.reviewResult}</strong></span>
        </section>
        <div className="v4-settings-tags">
          <TagChip tag={getV4Tag("category", item.category)} />
          <OwnerRoleChip role={item.ownerRole} />
          <TagChip tag={getV4Tag("severity", item.severity)} />
          <TagChip tag={getV4Tag("priority", item.priority)} />
          <TagChip tag={getV4Tag("status", detailStatus)} />
          <TagChip tag={getV4Tag("source", item.sourceType)} />
        </div>
      </article>
      <div className="v4-action-buttons">
        <button type="button" className="v4-inline-action" onClick={() => onOpen("issues")}>进入问题与工单中心</button>
        <button type="button" className="v4-inline-action" onClick={() => onOpen(routeKey)}>进入关联工作流</button>
        {item.relatedRoutes.analytics ? <button type="button" className="v4-inline-action" onClick={() => onOpen("analytics")}>查看关联图表</button> : null}
        {item.relatedReportId ? <button type="button" className="v4-inline-action" onClick={() => onOpen("report")}>查看管理摘要</button> : null}
      </div>
    </div>
  );
}
function ActionWorkbench({ project, selectedActionId: externalSelectedActionId, activeRoleOwner, onOpen }: { project: V4ProjectConfig; selectedActionId: string; activeRoleOwner?: V4Owner; onOpen: (view: V4NavKey) => void }) {
  const [selectedActionId, setSelectedActionId] = useState((externalSelectedActionId || project.actions[0]?.id) ?? "");
  const [selectedStatuses, setSelectedStatuses] = useState<V4IssueStatus[]>([]);
  const [selectedPriorities, setSelectedPriorities] = useState<V4Priority[]>([]);
  const [selectedSeverities, setSelectedSeverities] = useState<V4Severity[]>([]);
  const [openFilter, setOpenFilter] = useState<"status" | "priority" | "severity" | null>(null);
  const statuses: V4IssueStatus[] = ["pending", "assigned", "validating", "processing", "responded", "watching", "review", "closed"];
  const priorities: V4Priority[] = ["high", "medium", "low"];
  const severities: V4Severity[] = ["high", "medium", "low"];
  const filteredActions = prioritizeByOwner(project.actions.filter((item) =>
    (selectedStatuses.length === 0 || selectedStatuses.includes(item.status)) &&
    (selectedPriorities.length === 0 || selectedPriorities.includes(item.priority)) &&
    (selectedSeverities.length === 0 || selectedSeverities.includes(item.severity)),
  ), activeRoleOwner, actionOwnerText);
  const groupedActions = statuses
    .map((status) => ({ status, actions: filteredActions.filter((item) => item.status === status) }))
    .filter((group) => group.actions.length > 0);
  const selectedAction = filteredActions.find((item) => item.id === selectedActionId) ?? filteredActions[0] ?? project.actions[0];
  const relatedReport = selectedAction?.relatedReportId ? project.reports.find((item) => item.id === selectedAction.relatedReportId) : project.reports.find((item) => item.kind === "action");
  const statusFilterLabel = selectedStatuses.length === 0 ? "全部状态" : `${selectedStatuses.length} 个状态`;
  const priorityFilterLabel = selectedPriorities.length === 0 ? "全部优先级" : `${selectedPriorities.length} 个优先级`;
  const severityFilterLabel = selectedSeverities.length === 0 ? "全部影响" : `${selectedSeverities.length} 个影响等级`;
  const toggleStatus = (status: V4IssueStatus) => {
    setSelectedStatuses((current) => current.includes(status) ? current.filter((item) => item !== status) : [...current, status]);
  };
  const togglePriority = (priority: V4Priority) => {
    setSelectedPriorities((current) => current.includes(priority) ? current.filter((item) => item !== priority) : [...current, priority]);
  };
  const toggleSeverity = (severity: V4Severity) => {
    setSelectedSeverities((current) => current.includes(severity) ? current.filter((item) => item !== severity) : [...current, severity]);
  };

  useEffect(() => {
    setSelectedActionId((externalSelectedActionId || project.actions[0]?.id) ?? "");
    setSelectedStatuses([]);
    setSelectedPriorities([]);
    setSelectedSeverities([]);
    setOpenFilter(null);
  }, [project.id, project.actions, externalSelectedActionId, activeRoleOwner?.id]);

  return (
    <div className="v4-workspace-grid v4-workspace-grid-wide v4-action-workspace">
      <GlassCard className="v4-workspace-card" tone="gold">
        <PanelHeader eyebrow="Action Tickets" title="工单列表" chips={activeRoleOwner ? <StatusChip tone="cyan">{activeRoleOwner.role}</StatusChip> : undefined} />
        <div className="v4-filter-toolbar">
          <FilterDropdown
            label="状态"
            summary={statusFilterLabel}
            options={statuses.map((status) => ({ value: status, label: v4TagLabels.status[status] }))}
            selected={selectedStatuses}
            open={openFilter === "status"}
            onOpenChange={(open) => setOpenFilter(open ? "status" : null)}
            onToggle={(value) => toggleStatus(value as V4IssueStatus)}
            onClear={() => setSelectedStatuses([])}
          />
          <FilterDropdown
            label="优先级"
            summary={priorityFilterLabel}
            options={priorities.map((priority) => ({ value: priority, label: v4TagLabels.priority[priority] }))}
            selected={selectedPriorities}
            open={openFilter === "priority"}
            onOpenChange={(open) => setOpenFilter(open ? "priority" : null)}
            onToggle={(value) => togglePriority(value as V4Priority)}
            onClear={() => setSelectedPriorities([])}
          />
          <FilterDropdown
            label="影响等级"
            summary={severityFilterLabel}
            options={severities.map((severity) => ({ value: severity, label: v4TagLabels.severity[severity] }))}
            selected={selectedSeverities}
            open={openFilter === "severity"}
            onOpenChange={(open) => setOpenFilter(open ? "severity" : null)}
            onToggle={(value) => toggleSeverity(value as V4Severity)}
            onClear={() => setSelectedSeverities([])}
          />
          <span className="v4-filter-summary">{filteredActions.length} 张工单</span>
        </div>
        <div className="v4-workspace-list">
          {groupedActions.map((group) => (
            <section key={group.status} className="v4-action-status-group" aria-label={v4TagLabels.status[group.status]}>
              <div className="v4-action-status-heading"><strong>{v4TagLabels.status[group.status]}</strong><span>{group.actions.length}</span></div>
              {group.actions.map((item) => (
                <button key={item.id} type="button" className={cn("v4-workspace-row", `v4-tone-${severityTone(item.severity)}`, selectedAction?.id === item.id && "is-selected", activeRoleOwner && ownerMatchesText(activeRoleOwner, actionOwnerText(item)) && "is-role-active")} onClick={() => setSelectedActionId(item.id)} title={item.sourceCommentExcerpt}>
                  <span><strong>{item.id} · {item.finding}</strong><small>{item.sourceIssueId} · {workflowLabels[item.workflowId]} · {item.dueLabel}</small></span>
                  <span className="v4-signal-tags">
                    <TagChip tag={getV4Tag("category", item.category)} />
                    <TagChip tag={getV4Tag("severity", item.severity)} />
                    <TagChip tag={getV4Tag("status", item.status)} />
                  </span>
                </button>
              ))}
            </section>
          ))}
          {filteredActions.length === 0 ? <p className="v4-empty-state">当前状态下暂无行动工单。</p> : null}
        </div>
      </GlassCard>
      <GlassCard className="v4-workspace-card v4-workspace-card-xl" tone="accent">
        <PanelHeader eyebrow="Ticket Detail" title="工单详情" />
        {selectedAction ? <ActionDetail item={selectedAction} onOpen={onOpen} /> : <p className="v4-empty-state">暂无行动工单。</p>}
      </GlassCard>
      <GlassCard className="v4-workspace-card" tone="purple">
        <PanelHeader eyebrow="Related Routes" title="关联路由" />
        {selectedAction ? <InfoList items={[
          { title: "工作流", detail: workflowLabels[selectedAction.workflowId], source: selectedAction.sourceType },
          { title: "图表", detail: selectedAction.relatedRoutes.analytics ?? "无关联图表", source: selectedAction.relatedRoutes.analytics ? "derived" : selectedAction.sourceType },
          { title: "报告", detail: selectedAction.relatedReportId ?? "待复盘生成", source: relatedReport?.source ?? selectedAction.sourceType },
        ]} /> : null}
      </GlassCard>
      <GlassCard className="v4-workspace-card v4-manual-review-card" tone="purple">
        <PanelHeader eyebrow="Review Input" title="复盘录入" chips={<StatusChip source="mock">手动录入</StatusChip>} />
        <ManualReviewInput action={selectedAction} />
      </GlassCard>
    </div>
  );
}

function ManualReviewInput({ action }: { action?: V4ActionItem }) {
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewBody, setReviewBody] = useState("");
  const [drafts, setDrafts] = useState<Array<{ id: string; title: string; body: string; createdAt: string }>>([]);
  const canSubmit = reviewTitle.trim().length > 0 || reviewBody.trim().length > 0;

  const addDraft = () => {
    if (!canSubmit) return;
    const now = new Date();
    setDrafts((current) => [
      {
        id: `${action?.id ?? "review"}-${now.getTime()}`,
        title: reviewTitle.trim() || `复盘草稿 · ${action?.id ?? "未关联工单"}`,
        body: reviewBody.trim() || "待补充复盘内容。",
        createdAt: now.toLocaleString("zh-CN", { hour12: false }),
      },
      ...current,
    ]);
    setReviewTitle("");
    setReviewBody("");
  };

  return (
    <div className="v4-manual-review">
      <div className="v4-manual-review-context">
        <span><small>关联工单</small><strong>{action ? `${action.id} · ${action.finding}` : "未选择工单"}</strong></span>
        <span><small>建议复盘方向</small><strong>{action?.reviewResult ?? "记录事实、判断、行动、责任人、阻塞项和下次检查时间。"}</strong></span>
      </div>
      <label className="v4-review-input-field">
        <span>复盘标题</span>
        <input value={reviewTitle} onChange={(event) => setReviewTitle(event.target.value)} placeholder="例如：性能负评复核 · 本周复盘" />
      </label>
      <label className="v4-review-input-field">
        <span>复盘内容</span>
        <textarea value={reviewBody} onChange={(event) => setReviewBody(event.target.value)} placeholder="手动记录：事实 / 判断 / 采取行动 / 责任人 / 阻塞项 / 下次复核时间。" rows={5} />
      </label>
      <div className="v4-manual-review-actions">
        <button type="button" className="v4-inline-action" disabled={!canSubmit} onClick={addDraft}>添加复盘内容</button>
        <StatusChip source="mock">本地草稿</StatusChip>
      </div>
      <div className="v4-manual-review-drafts" aria-label="复盘草稿列表">
        {drafts.length ? drafts.map((draft) => (
          <article key={draft.id} className="v4-manual-review-draft">
            <span><strong>{draft.title}</strong><small>{draft.createdAt}</small></span>
            <p>{draft.body}</p>
          </article>
        )) : <p className="v4-empty-state">暂无复盘内容。请在上方手动录入本次处理结论、后续行动和复盘沉淀。</p>}
      </div>
    </div>
  );
}

function ContentWorkspace({ project, onOpen }: { project: V4ProjectConfig; onOpen: (view: V4NavKey) => void }) {
  const contentActions = project.actions.filter((item) => item.routeKey === "content" || /FAQ|Brief|KOL|UGC|内容|文化|素材|解释/.test(`${item.finding} ${item.action} ${item.nextStep}`));
  const contentReports = project.reports.filter((item) => item.kind === "opportunity" || /内容|Brief|KOL|UGC|文化|素材/.test(`${item.title} ${item.summary}`));
  const contentSignals = project.signals.filter((item) => item.category === "content" || item.category === "publishing" || /内容|文化|Brief|KOL|素材|解释/.test(`${item.title} ${item.action}`));
  const contentSections = getPublishingContentSections(project, contentActions, contentReports, contentSignals);
  const briefItems = getPublishingBriefItems(project, contentActions);

  return (
    <div className="v4-workspace-grid v4-workspace-grid-wide v4-content-workspace">
      <GlassCard className="v4-workspace-card" tone="purple">
        <PanelHeader eyebrow="Brief Generator" title="Brief Generator" chips={<TagChip tag={getV4Tag("workflow", "content")} />} />
        <InfoList items={briefItems} />
      </GlassCard>
      {contentSections.map((section) => (
        <GlassCard key={section.title} className="v4-workspace-card" tone={section.tone}>
          <PanelHeader eyebrow={section.eyebrow} title={section.title} action={section.routeLabel} onAction={createRouteAction(section.route, onOpen)} />
          <InfoList items={section.items} />
        </GlassCard>
      ))}
      <div className="v4-workspace-footnote" aria-label="内容管理边界说明">
        <strong>内容管理边界</strong>
        <span>只生成 FAQ、Brief、KOL、UGC、社区解释和发行素材机会；Mock / Future 项保留数据边界，不包装成真实业务结论。</span>
        <span className="v4-footnote-tags"><TagChip tag={getV4Tag("source", project.lifecycle === "launched" ? "derived" : "mock")} /><TagChip tag={getV4Tag("projectStage", project.lifecycle)} /></span>
      </div>
    </div>
  );
}
function ReleaseWorkspace({ project, onTimelineSelect }: { project: V4ProjectConfig; onTimelineSelect: (id: string) => void }) {
  const nextVersionIssues = project.issues.filter((item) => item.status === "watching" || item.status === "review" || item.priority === "high").slice(0, 5);
  const releaseActions = project.actions.filter((item) => item.routeKey === "release" || item.workflowId === "build-release" || /版本|构建|补丁|QA|复盘|里程碑/.test(`${item.finding} ${item.action} ${item.nextStep}`)).slice(0, 5);
  return (
    <div className="v4-workspace-grid v4-release-workspace">
      <GlassCard className="v4-workspace-card" tone="gold">
        <PanelHeader eyebrow="Timeline" title="项目时间线" />
        <ol className="v4-timeline-list v4-timeline-list-roomy">
          {project.timeline.map((item) => (
            <li key={item.id} className={cn("v4-timeline-item", `is-${item.status}`)}>
              <button type="button" onClick={() => item.status !== "disabled" && onTimelineSelect(item.id)} disabled={item.status === "disabled"}>
                <span className="v4-timeline-date">{item.date}</span><span className="v4-timeline-copy"><strong>{item.title}</strong><small>{item.detail}</small></span><StatusChip source={item.source} />
              </button>
            </li>
          ))}
        </ol>
      </GlassCard>
      <GlassCard className="v4-workspace-card" tone="cyan">
        <PanelHeader eyebrow="Checklist" title="发布检查清单" />
        <ChecklistList items={project.checklist} />
      </GlassCard>
      <GlassCard className="v4-workspace-card" tone="red">
        <PanelHeader eyebrow="Release Gate" title="版本门禁与边界" chips={<TagChip tag={getV4Tag("workflow", "release")} />} />
        <InfoList items={[
          { title: "门禁范围", detail: "只承载构建健康、版本节点、补丁验证、QA 风险和发布检查，不承载普通玩家反馈分布。", source: project.lifecycle === "launched" ? "derived" : "mock" },
          { title: "当前阻塞", detail: project.checklist.find((item) => item.status === "validating" || item.status === "processing")?.detail ?? "暂无明确阻塞，继续按检查清单复核。", source: project.lifecycle === "launched" ? "derived" : "mock" },
          { title: "下一步", detail: "需要进入问题与工单中心查看证据链，再决定是否进入版本发布队列。", source: project.lifecycle === "launched" ? "derived" : "future" },
        ]} />
      </GlassCard>
      <GlassCard className="v4-workspace-card" tone="red">
        <PanelHeader eyebrow="Next Version" title="进入下版本问题" />
        <InfoList items={(nextVersionIssues.length ? nextVersionIssues : project.issues.slice(0, 3)).map((item) => ({ title: item.title, detail: `${item.owner} · ${item.action}`, source: item.source }))} />
      </GlassCard>
      <GlassCard className="v4-workspace-card" tone="purple">
        <PanelHeader eyebrow="Version Review" title="版本复盘输出" />
        <InfoList items={(releaseActions.length ? releaseActions : project.actions.slice(0, 3)).map((item) => ({ title: item.reviewResult, detail: `${item.finding} · ${item.nextAction}`, source: item.sourceType }))} />
      </GlassCard>
    </div>
  );
}

function SignalsWorkspace({ project, onOpen }: { project: V4ProjectConfig; onOpen: (view: V4NavKey) => void }) {
  const sections = getExternalSignalSections(project);
  return (
    <div className="v4-workspace-grid v4-workspace-grid-wide v4-signals-workspace">
      <GlassCard className="v4-workspace-card" tone="purple">
        <PanelHeader eyebrow="External Signal Radar" title="外部信号雷达" chips={<StatusChip source={project.id === "wukong" ? "public" : "future"} />} />
        <div className="v4-workspace-list">
          {project.signals.map((item) => (
            <button key={item.id} type="button" className={cn("v4-workspace-row", `v4-tone-${categoryTone(item.category)}`)} onClick={() => onOpen(item.relatedWorkflow)}>
              <span><strong>{item.title}</strong><small>{item.source} · {item.time} · {item.ownerRole}</small></span>
              <span className="v4-signal-tags"><StatusChip tone={categoryTone(item.category)}>{v4TagLabels.category[item.category]}</StatusChip><StatusChip tone={sentimentTone(item.sentiment)}>{v4TagLabels.sentiment[item.sentiment]}</StatusChip><StatusChip source={item.sourceType} /></span>
            </button>
          ))}
        </div>
      </GlassCard>
      {sections.map((section) => (
        <GlassCard key={section.title} className="v4-workspace-card" tone={section.tone}>
          <PanelHeader eyebrow={section.eyebrow} title={section.title} action={section.actionLabel} onAction={createRouteAction(section.route, onOpen)} />
          <InfoList items={section.items} />
        </GlassCard>
      ))}
      <GlassCard className="v4-workspace-card v4-workspace-card-xl" tone="accent">
        <PanelHeader eyebrow="Brief / Content / Timeline / Issue" title="关联项目入口" />
        <InfoList items={project.actions.filter((item) => item.routeKey === "content" || item.finding.includes("Brief") || item.action.includes("Brief") || item.action.includes("UGC")).map((item) => ({ title: item.finding, detail: item.nextStep, source: item.source }))} />
        <div className="v4-action-buttons">
          <button type="button" className="v4-inline-action" onClick={() => onOpen("content")}>进入商务与内容</button>
          <button type="button" className="v4-inline-action" onClick={() => onOpen("release")}>查看版本时间线</button>
          <button type="button" className="v4-inline-action" onClick={() => onOpen("issues")}>查看关联 Issue</button>
          <button type="button" className="v4-inline-action" onClick={() => onOpen("owners")}>查看关联团队</button>
        </div>
      </GlassCard>
    </div>
  );
}

function FeedbackWorkspace({ project, selectedSegment, onOpen, onSegmentOpen, onSegmentSelect }: { project: V4ProjectConfig; selectedSegment: "全部" | V4PlayerSegmentId; onOpen: (view: V4NavKey) => void; onSegmentOpen: (segment: V4PlayerSegmentId, target?: V4NavKey) => void; onSegmentSelect: (segment: "全部" | V4PlayerSegmentId) => void }) {
  const [activeTopic, setActiveTopic] = useState("全部");
  const [activeSentiment, setActiveSentiment] = useState("全部");
  const topics = ["全部", ...Array.from(new Set(project.feedback.map((item) => item.topic)))];
  const sentiments: Array<"全部" | V4FeedbackItem["sentiment"]> = ["全部", "positive", "neutral", "negative"];
  const selectedQuadrant = selectedSegment === "全部" ? undefined : project.analytics.quadrants.find((item) => item.id === selectedSegment);
  const segmentTopics = new Set(selectedQuadrant?.topTopics ?? []);
  const filteredFeedback = project.feedback.filter((item) =>
    (activeTopic === "全部" || item.topic === activeTopic) &&
    (activeSentiment === "全部" || item.sentiment === activeSentiment) &&
    (!selectedQuadrant || item.quadrantId === selectedSegment || segmentTopics.has(item.topic) || selectedQuadrant.topTopics.some((topic) => item.summary.includes(topic))),
  );
  const linkedActions = project.actions.filter((item) => filteredFeedback.some((feedbackItem) => feedbackItem.relatedActionId === item.id)).slice(0, 4);

  return (
    <div className="v4-workspace-grid v4-workspace-grid-wide v4-feedback-workspace">
      <GlassCard className="v4-workspace-card" tone="jade">
        <PanelHeader eyebrow="Feedback Pool" title="玩家反馈样本" chips={<><StatusChip source="real" />{selectedQuadrant ? <TagChip tag={getV4Tag("category", selectedQuadrant.title)} /> : null}</>} />
        <div className="v4-filter-bar">
          {topics.map((topic) => <button key={topic} type="button" className={cn("v4-filter-pill", activeTopic === topic && "is-selected")} onClick={() => setActiveTopic(topic)}>{topic}</button>)}
        </div>
        <div className="v4-filter-bar">
          {sentiments.map((sentiment) => <button key={sentiment} type="button" className={cn("v4-filter-pill", activeSentiment === sentiment && "is-selected")} onClick={() => setActiveSentiment(sentiment)}>{sentiment === "全部" ? "全部情绪" : v4TagLabels.sentiment[sentiment]}</button>)}
        </div>
        <div className="v4-workspace-list">
          {filteredFeedback.length ? filteredFeedback.map((item) => <FeedbackRow key={item.id} item={item} />) : <p className="v4-empty-state">当前筛选条件下暂无反馈摘要。</p>}
        </div>
      </GlassCard>
      <GlassCard className="v4-workspace-card v4-workspace-card-xl" tone="gold">
        <PanelHeader eyebrow="Quadrant Filter" title="玩家四象限筛选器" chips={<><StatusChip source="derived" />{selectedSegment !== "全部" ? <TagChip tag={getV4Tag("workflow", "feedback")} /> : null}</>} />
        <div className="v4-filter-bar">
          <button type="button" className={cn("v4-filter-pill", selectedSegment === "全部" && "is-selected")} onClick={() => onSegmentSelect("全部")}>全部象限</button>
          {playerSegmentOrder.map((segment) => <button key={segment} type="button" className={cn("v4-filter-pill", selectedSegment === segment && "is-selected")} onClick={() => onSegmentSelect(segment)}>{playerSegmentMeta[segment].title}</button>)}
        </div>
        <PlayerStrategyQuadrant project={project} variant="filter" selectedSegment={selectedSegment} onSegmentSelect={onSegmentSelect} onSegmentOpen={onSegmentOpen} />
      </GlassCard>
      <DistributionCard title="反馈主题" data={project.analytics.topicDistribution} tone="purple" />
      <GlassCard className="v4-workspace-card" tone="amber">
        <PanelHeader eyebrow="High Priority" title="高优先级反馈池" />
        <InfoList items={(linkedActions.length ? linkedActions : project.actions.filter((item) => item.relatedQuadrantId === "early_churn_risk" || item.relatedQuadrantId === "deep_experience_issue")).map((item) => ({ title: item.finding, detail: `${item.sourceCommentExcerpt} 下一步：${item.nextAction}`, source: item.source }))} />
        <button type="button" className="v4-inline-action" onClick={() => onOpen("issues")}>转入问题与工单</button>
      </GlassCard>
      <GlassCard className="v4-workspace-card" tone="accent">
        <PanelHeader eyebrow="FAQ / Community" title="社区动作建议" />
        <InfoList items={project.actions.filter((item) => item.routeKey === "content" || item.ownerRole.includes("社区")).map((item) => ({ title: item.action, detail: item.nextStep, source: item.source }))} />
        <button type="button" className="v4-inline-action" onClick={() => onOpen("content")}>转入内容工作流</button>
      </GlassCard>
    </div>
  );
}

function DisabledFeedback({ project }: { project: V4ProjectConfig }) {
  return (
    <GlassCard className="v4-disabled-workspace" tone="disabled" disabled>
      <div><V4Icon name="message" className="v4-icon" /><h3>玩家反馈不可用</h3><p>{project.disabledModules.feedback}</p></div>
      <div className="v4-settings-tags"><StatusChip source="future" /><StatusChip tone="disabled">不可用</StatusChip></div>
      <p>后续接入试玩反馈、媒体试玩和社区问卷后开启。当前页面不会展示悟空评论数据，也不会展示上线后负向工单。</p>
    </GlassCard>
  );
}

type RaciRole = "R" | "A" | "C" | "I";

type RaciScenario = {
  id: string;
  title: string;
  trigger: string;
  output: string;
  source: V4SourceType;
  roles: Record<string, RaciRole>;
  steps: Array<{ label: string; role: string; detail: string; tone: V4Tone }>;
};

const raciRoleMeta: Record<RaciRole, { title: string; detail: string; tone: V4Tone }> = {
  R: { title: "负责", detail: "直接执行并交付结果", tone: "jade" },
  A: { title: "审批", detail: "最终拍板和优先级确认", tone: "gold" },
  C: { title: "协作", detail: "提供证据、判断或资源", tone: "cyan" },
  I: { title: "知会", detail: "同步进展和复盘结论", tone: "slate" },
};

function OwnersWorkspace({ project, selectedOwner, activeRoleOwner, onOwnerSelect }: { project: V4ProjectConfig; selectedOwner: V4Owner; activeRoleOwner?: V4Owner; onOwnerSelect: (id: string) => void }) {
  const [selectedOwnerIds, setSelectedOwnerIds] = useState<string[]>([]);
  const raciScenarios = buildRaciScenarios(project);
  const [selectedRaciId, setSelectedRaciId] = useState("");
  const activeOwners = selectedOwnerIds.length ? project.owners.filter((owner) => selectedOwnerIds.includes(owner.id)) : prioritizeOwners(project.owners, activeRoleOwner);
  const activeRoles = new Set(activeOwners.map((owner) => owner.role));
  const teamActions = project.actions.filter((item) => activeOwners.some((owner) => item.ownerRole.includes(owner.role) || owner.collaborators.some((role) => item.ownerRole.includes(role))));
  const ownerActions = teamActions.length ? teamActions : project.actions.filter((item) => item.ownerRole.includes(selectedOwner.role) || selectedOwner.collaborators.some((role) => item.ownerRole.includes(role))).slice(0, 4);
  const teamIssues = project.issues.filter((issue) => activeOwners.some((owner) => issue.owner.includes(owner.role.slice(0, 2)) || owner.role.includes(issue.owner.slice(0, 2))));
  const teamSections = getTeamReviewSections(project, activeOwners, teamActions, teamIssues);
  const selectedRaci = selectedRaciId ? raciScenarios.find((scenario) => scenario.id === selectedRaciId) : undefined;
  const flowScenario = selectedRaci ?? raciScenarios[0];
  const toggleOwnerFilter = (id: string, exclusive = false) => {
    setSelectedOwnerIds((current) => exclusive ? [id] : current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  };
  const selectOwnerCard = (id: string) => {
    onOwnerSelect(id);
    setSelectedOwnerIds([id]);
  };
  useEffect(() => {
    setSelectedOwnerIds([]);
    setSelectedRaciId("");
  }, [project.id]);
  return (
    <div className="v4-workspace-grid v4-workspace-grid-wide v4-owners-workspace">
      <GlassCard className="v4-workspace-card" tone="gold">
        <PanelHeader eyebrow="Owner Matrix" title="团队责任视图" chips={<StatusChip source={project.lifecycle === "launched" ? "derived" : "mock"}>{activeOwners.length} 个团队</StatusChip>} />
        <div className="v4-filter-caption"><strong>团队筛选器</strong><small>单击多选，双击单选</small></div>
        <div className="v4-filter-bar">
          <button type="button" className={cn("v4-filter-pill", selectedOwnerIds.length === 0 && "is-selected")} onClick={() => setSelectedOwnerIds([])}>全部团队</button>
          {prioritizeOwners(project.owners, activeRoleOwner).map((ownerItem) => (
            <button key={ownerItem.id} type="button" className={cn("v4-filter-pill", selectedOwnerIds.includes(ownerItem.id) && "is-selected")} onClick={() => toggleOwnerFilter(ownerItem.id)} onDoubleClick={() => toggleOwnerFilter(ownerItem.id, true)} title="单击多选，双击单选">
              {ownerItem.role}
            </button>
          ))}
        </div>
        <div className="v4-owner-grid v4-owner-grid-workspace">
          {activeOwners.map((ownerItem) => (
            <button key={ownerItem.id} type="button" className={cn("v4-owner-card", selectedOwnerIds.includes(ownerItem.id) && "is-selected", activeRoleOwner?.id === ownerItem.id && "is-role-active", ownerItem.status === "at_risk" && "is-risk")} onClick={() => selectOwnerCard(ownerItem.id)}>
              <span className="v4-owner-head"><span className="v4-owner-avatar">{ownerItem.role.slice(0, 1)}</span><span><strong>{ownerItem.role}</strong><small>{ownerItem.roleEn}</small></span></span>
              <span className="v4-owner-name">{ownerItem.responsibility}</span>
              <span className="v4-owner-metrics"><small>{ownerItem.tasks} 项任务</small><strong>{ownerItem.progress}%</strong></span>
              <span className="v4-owner-progress"><span style={{ width: `${ownerItem.progress}%` }} /></span>
              <span className="v4-owner-foot"><StatusChip tone={ownerStatusTone(ownerItem.status)}>{v4TagLabels.ownerStatus[ownerItem.status]}</StatusChip></span>
            </button>
          ))}
        </div>
      </GlassCard>
      <GlassCard className="v4-workspace-card v4-raci-card" tone="gold">
        <PanelHeader eyebrow="RACI Matrix" title="RACI 责任矩阵" chips={<><StatusChip source={project.lifecycle === "launched" ? "derived" : "mock"} />{selectedOwnerIds.length ? <StatusChip tone="cyan">{activeOwners.length} 个团队</StatusChip> : null}</>} />
        <RaciMatrix scenarios={raciScenarios} owners={activeOwners} selectedOwner={selectedOwner} selectedScenarioId={selectedRaci?.id ?? ""} onScenarioSelect={setSelectedRaciId} />
      </GlassCard>
      <GlassCard className="v4-workspace-card v4-raci-flow-card" tone="accent">
        <PanelHeader eyebrow="Scenario Flow" title="常见协作场景流转图" chips={<><StatusChip source={flowScenario?.source ?? "mock"} />{selectedRaci ? <StatusChip tone="cyan">已选择场景</StatusChip> : null}</>} />
        {flowScenario ? <RaciScenarioFlow scenario={flowScenario} /> : <p className="v4-empty-state">请选择一个 RACI 场景查看协作流转。</p>}
      </GlassCard>
      <GlassCard className="v4-workspace-card v4-workspace-card-xl" tone="red">
        <PanelHeader eyebrow="Owner Actions" title="团队内反馈问题整理" chips={<StatusChip source={project.lifecycle === "launched" ? "derived" : "mock"}>{teamActions.length} 项</StatusChip>} />
        <InfoList items={(ownerActions.length ? ownerActions : project.actions.slice(0, 3)).map((item) => ({ title: item.finding, detail: `${item.ownerRole} · ${item.action} 下一步：${item.nextStep}`, source: item.source }))} />
      </GlassCard>
      {teamSections.map((section) => (
        <GlassCard key={section.title} className="v4-workspace-card" tone={section.tone}>
          <PanelHeader eyebrow={section.eyebrow} title={section.title} chips={section.title === "问题状态" ? <StatusChip source="derived">{activeRoles.size} 类角色</StatusChip> : undefined} />
          <InfoList items={section.items} />
        </GlassCard>
      ))}
    </div>
  );
}

function RaciMatrix({ scenarios, owners, selectedOwner, selectedScenarioId, onScenarioSelect }: { scenarios: RaciScenario[]; owners: V4Owner[]; selectedOwner: V4Owner; selectedScenarioId: string; onScenarioSelect: (id: string) => void }) {
  const gridTemplateColumns = `minmax(188px, 1.4fr) repeat(${Math.max(owners.length, 1)}, minmax(72px, 0.8fr))`;
  return (
    <div className="v4-raci-matrix">
      <div className="v4-raci-legend" aria-label="RACI 说明">
        {(Object.keys(raciRoleMeta) as RaciRole[]).map((role) => (
          <span key={role} className={cn("v4-raci-legend-item", `is-${role.toLowerCase()}`)}>
            <b>{role}</b><small>{raciRoleMeta[role].title}</small>
          </span>
        ))}
      </div>
      <div className="v4-raci-table" role="table" aria-label="团队责任 RACI 矩阵">
        <div className="v4-raci-row v4-raci-head" style={{ gridTemplateColumns }} role="row">
          <span>游戏公司常见场景</span>
          {owners.map((owner) => <span key={owner.id}>{owner.role.replace("负责人", "")}</span>)}
        </div>
        {scenarios.map((scenario) => (
          <button key={scenario.id} type="button" className={cn("v4-raci-row", selectedScenarioId === scenario.id && "is-selected")} style={{ gridTemplateColumns }} onClick={() => onScenarioSelect(selectedScenarioId === scenario.id ? "" : scenario.id)} title="点击选择场景，再次点击取消高亮">
            <span className="v4-raci-scenario"><strong>{scenario.title}</strong><small>{scenario.trigger}</small></span>
            {owners.map((owner) => {
              const mark = scenario.roles[owner.role] ?? inferRaciRole(scenario, owner);
              return (
                <span key={owner.id} className={cn("v4-raci-mark", `is-${mark.toLowerCase()}`, selectedOwner.id === owner.id && "is-owner")}>
                  <b>{mark}</b>
                  <small>{raciRoleMeta[mark].title}</small>
                </span>
              );
            })}
          </button>
        ))}
      </div>
    </div>
  );
}

function RaciScenarioFlow({ scenario }: { scenario: RaciScenario }) {
  return (
    <div className="v4-raci-flow">
      <div className="v4-raci-flow-track">
        {scenario.steps.map((step, index) => (
          <div key={`${scenario.id}-${step.label}`} className={cn("v4-raci-step", `v4-tone-${step.tone}`)}>
            <span className="v4-raci-step-index">{index + 1}</span>
            <strong>{step.label}</strong>
            <small>{step.role}</small>
            <p>{step.detail}</p>
          </div>
        ))}
      </div>
      <div className="v4-raci-outcome">
        <span><strong>输出物</strong><small>{scenario.output}</small></span>
        <StatusChip source={scenario.source} />
      </div>
    </div>
  );
}
function findActionForIssue(project: V4ProjectConfig, issue: V4Issue) {
  return project.actions.find((item) =>
    item.id === issue.relatedActionId ||
    item.relatedIssueId === issue.id ||
    item.sourceIssueId === issue.id ||
    item.relatedRoutes.issue === issue.id,
  );
}

function findActionForIssueId(project: V4ProjectConfig, issueId?: string) {
  if (!issueId) return undefined;
  const issue = project.issues.find((item) => item.id === issueId);
  return issue ? findActionForIssue(project, issue) : project.actions.find((item) =>
    item.relatedIssueId === issueId ||
    item.sourceIssueId === issueId ||
    item.relatedRoutes.issue === issueId,
  );
}

function reportActionScore(item: V4ActionItem) {
  return overviewSeverityRank[item.severity] * 10 + overviewPriorityRank[item.priority];
}

function findActionForReport(project: V4ProjectConfig, report: V4ReportItem) {
  const route = resolveReportRoute(report.kind);
  return project.actions
    .filter((item) => item.relatedReportId === report.id)
    .sort((a, b) => reportActionScore(b) - reportActionScore(a))[0]
    ?? project.actions.find((item) => item.routeKey === route)
    ?? project.actions.find((item) => item.relatedRoutes.report === report.id);
}

function reportListTitle(item: V4ReportItem) {
  if (item.kind === "risk" && item.title.includes("核心")) return item.summary.replace(/。$/, "");
  if (item.kind === "opportunity" && item.title.includes("核心")) return item.summary.replace(/。$/, "");
  return item.title;
}

function ReportWorkspace({ project, onActionOpen }: { project: V4ProjectConfig; onActionOpen: (actionId?: string) => void }) {
  const risks = project.reports.filter((item) => item.kind === "risk");
  const opportunities = project.reports.filter((item) => item.kind === "opportunity");
  const evidenceActions = project.actions.filter((item) => item.sourceCommentExcerpt);
  const reviewActions = project.actions.filter((item) => item.status === "review" || item.relatedReportId).slice(0, 4);
  const actionPanelRef = useRef<HTMLDivElement>(null);
  const evidencePanelRef = useRef<HTMLDivElement>(null);
  const [selectedReportActionId, setSelectedReportActionId] = useState("");
  const selectedReportAction = project.actions.find((item) => item.id === selectedReportActionId);

  useEffect(() => {
    setSelectedReportActionId("");
  }, [project.id]);

  const focusReportAction = (actionId?: string, target: "action" | "evidence" = "action") => {
    if (!actionId) return;
    setSelectedReportActionId(actionId);
    window.setTimeout(() => {
      (target === "evidence" ? evidencePanelRef.current : actionPanelRef.current)?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 0);
  };

  const riskItems: InfoListItem[] = [
    ...risks.map((item) => {
      const relatedActionId = findActionForReport(project, item)?.id;
      const selected = selectedReportActionId === relatedActionId;
      return {
        title: reportListTitle(item),
        detail: `${item.summary} 建议：${item.action}`,
        source: item.source,
        tone: selected ? "red" as V4Tone : "slate" as V4Tone,
        tags: <><OwnerRoleChip role={item.ownerRole} />{item.status ? <TagChip tag={getV4Tag("status", item.status)} /> : null}</>,
        selected,
        onSelect: () => focusReportAction(relatedActionId),
      };
    }),
    ...project.issues.filter((item) => item.priority === "high" || item.severity === "high").slice(0, 3).map((item) => {
      const selected = selectedReportAction?.relatedIssueId === item.id || selectedReportAction?.sourceIssueId === item.id || selectedReportAction?.id === item.relatedActionId;
      const rowTone = selected ? severityTone(item.severity) : "slate";
      const chipTone = severityTone(item.severity);
      return {
        title: item.title,
        detail: `${item.evidence} 下一步：${item.action}`,
        source: item.source,
        tone: rowTone as V4Tone,
        tags: <><StatusChip tone={chipTone}>{v4TagLabels.severity[item.severity]}</StatusChip><OwnerRoleChip role={item.owner} /><TagChip tag={getV4Tag("status", item.status)} /></>,
        selected,
        onSelect: () => focusReportAction(findActionForIssue(project, item)?.id),
      };
    }),
    ...project.actions.filter((item) => item.severity === "high" || item.priority === "high").slice(0, 2).map((item) => {
      const selected = selectedReportActionId === item.id;
      const rowTone = selected ? severityTone(item.severity) : "slate";
      const chipTone = severityTone(item.severity);
      return {
        title: item.finding,
        detail: `${item.judgment} Owner：${item.ownerRole}`,
        source: item.sourceType,
        tone: rowTone as V4Tone,
        tags: <><StatusChip tone={chipTone}>{v4TagLabels.severity[item.severity]}</StatusChip><OwnerRoleChip role={item.ownerRole} /><TagChip tag={getV4Tag("status", item.status)} /></>,
        selected,
        onSelect: () => focusReportAction(item.id),
      };
    }),
  ].slice(0, 5);
  const opportunityItems: InfoListItem[] = [
    ...opportunities.map((item) => {
      const relatedActionId = findActionForReport(project, item)?.id;
      const selected = selectedReportActionId === relatedActionId;
      return {
        title: reportListTitle(item),
        detail: `${item.summary} 建议：${item.action}`,
        source: item.source,
        tone: selected ? "gold" as V4Tone : "slate" as V4Tone,
        tags: <><OwnerRoleChip role={item.ownerRole} />{item.status ? <TagChip tag={getV4Tag("status", item.status)} /> : null}</>,
        selected,
        onSelect: () => focusReportAction(relatedActionId),
      };
    }),
    ...project.signals.filter((item) => item.sentiment === "positive" || item.category === "community" || item.category === "publishing").slice(0, 3).map((item) => ({
      title: item.title,
      detail: `${item.impact} 建议：${item.action}`,
      source: item.sourceType,
      tone: "gold" as V4Tone,
      tags: <><StatusChip tone="jade">{v4TagLabels.category[item.category]}</StatusChip><StatusChip source={item.sourceType} /></>,
      onSelect: () => focusReportAction(project.actions.find((action) => action.routeKey === "content" || action.routeKey === "signals")?.id),
    })),
    ...project.actions.filter((item) => item.routeKey === "content" || item.relatedQuadrantId === "core_advocate").slice(0, 2).map((item) => ({
      title: item.finding,
      detail: `${item.action} 下一步：${item.nextStep}`,
      source: item.sourceType,
      tone: "gold" as V4Tone,
      tags: <><OwnerRoleChip role={item.ownerRole} /><TagChip tag={getV4Tag("status", item.status)} /></>,
      selected: selectedReportActionId === item.id,
      onSelect: () => focusReportAction(item.id),
    })),
  ].slice(0, 5);
  return (
    <div className="v4-workspace-grid v4-workspace-grid-wide v4-report-workspace">
      <GlassCard className="v4-workspace-card v4-report-risk-card" tone="red">
        <PanelHeader eyebrow="Risk" title="核心风险" />
        <InfoList items={riskItems.length ? riskItems : project.reports.slice(0, 3).map((item) => ({ title: item.title, detail: item.summary, source: item.source }))} />
      </GlassCard>
      <GlassCard className="v4-workspace-card v4-report-opportunity-card" tone="gold">
        <PanelHeader eyebrow="Opportunity" title="核心机会" />
        <InfoList items={opportunityItems.length ? opportunityItems : project.reports.slice(0, 3).map((item) => ({ title: item.title, detail: item.action, source: item.source }))} />
      </GlassCard>
      <GlassCard ref={actionPanelRef} className="v4-workspace-card v4-workspace-card-xl v4-report-action-card" tone="accent">
        <PanelHeader eyebrow="Finding -> Action" title="核心发现与对应行动" />
        <div className="v4-action-list">
          {project.actions.map((item) => <ActionPairCard key={item.id} item={item} selected={item.id === selectedReportActionId} onSelect={() => focusReportAction(item.id, "evidence")} onActionOpen={onActionOpen} />)}
        </div>
      </GlassCard>
      <GlassCard ref={evidencePanelRef} className="v4-workspace-card v4-workspace-card-xl v4-report-evidence-card" tone="jade">
        <PanelHeader eyebrow="Evidence Trace" title="证据引用" chips={<><StatusChip source={project.lifecycle === "launched" ? "real" : "future"} />{selectedReportAction ? <StatusChip tone={severityTone(selectedReportAction.severity)}>已关联行动</StatusChip> : null}</>} />
        <InfoList items={evidenceActions.map((item) => ({
          title: `${item.sourceIssueId} · ${item.finding}`,
          detail: `${item.sourceCommentId ? `评论 ${item.sourceCommentId} · ` : ""}${item.sourceCommentExcerpt} 数据边界：${item.sourceReviewMeta.dataBoundary}`,
          source: item.sourceType,
          tone: item.id === selectedReportActionId ? severityTone(item.severity) : undefined,
          selected: item.id === selectedReportActionId,
          tags: <><StatusChip tone={severityTone(item.severity)}>{v4TagLabels.severity[item.severity]}</StatusChip><StatusChip source={item.sourceType} /></>,
          onSelect: () => focusReportAction(item.id, "action"),
        }))} />
      </GlassCard>
      <GlassCard className="v4-workspace-card v4-report-review-card" tone="purple">
        <PanelHeader eyebrow="Review Output" title="复盘输出" />
        <InfoList items={(reviewActions.length ? reviewActions.map((item) => ({ title: item.reviewResult, detail: `${item.finding} · ${item.nextAction}`, source: item.sourceType })) : project.timeline.slice(-3).map((item) => ({ title: item.title, detail: `${item.date} · ${item.detail}`, source: item.source })))} />
      </GlassCard>
      <GlassCard className="v4-workspace-card v4-report-boundary-card" tone="slate">
        <PanelHeader eyebrow="Boundary" title="数据边界" />
        <InfoList items={project.analytics.qualityNotes.map((item) => ({ title: item.title, detail: item.detail, source: item.source }))} />
      </GlassCard>
    </div>
  );
}

function ActionPairCard({ item, selected, onSelect, onActionOpen }: { item: V4ActionItem; selected?: boolean; onSelect: () => void; onActionOpen: (actionId?: string) => void }) {
  return (
    <article className={cn("v4-action-pair", `v4-tone-${severityTone(item.severity)}`, selected && "is-selected")} onClick={onSelect} title={item.nextStep}>
      <span><strong>发现</strong><small>{item.finding}</small></span>
      <span><strong>判断</strong><small>{item.judgment}</small></span>
      <span><strong>行动</strong><small>{item.action}</small></span>
      <span className="v4-action-card-foot">
        <OwnerRoleChip role={item.ownerRole} />
        <TagChip tag={getV4Tag("status", item.status)} />
        <button type="button" className="v4-inline-action v4-ticket-link-button" onClick={(event) => { event.stopPropagation(); onActionOpen(item.id); }}>进入工单</button>
      </span>
    </article>
  );
}
function SettingsWorkspace({ project }: { project: V4ProjectConfig }) {
  const dataAssetSections = getDataAssetSections(project);
  return (
    <div className="v4-workspace-grid v4-workspace-grid-wide v4-data-assets-workspace">
      {dataAssetSections.map((section) => (
        <GlassCard key={section.title} className="v4-workspace-card" tone={section.tone}>
          <PanelHeader eyebrow={section.eyebrow} title={section.title} />
          <InfoList items={section.items} />
        </GlassCard>
      ))}
      <div className="v4-workspace-footnote v4-data-assets-footnote" aria-label="数据资产方法注释">
        <div>
          <strong>标签颜色逻辑</strong>
          <span>同一业务含义跨模块保持同一语义色；“分析推导”只作为数据来源，不作为问题类型或状态。</span>
          <span className="v4-footnote-tags">{v4LegendItems.map((item) => <StatusChip key={item.label} tone={item.tone} title={item.description}>{item.label}</StatusChip>)}</span>
        </div>
        <div>
          <strong>真实 / 推导 / Mock 边界</strong>
          <span>{project.boundaryNote}</span>
          <span>悟空真实样本来自 {v4WukongSampleProvenance.sourceName}：聚合统计 {v4WukongSampleProvenance.aggregateReviewCount.toLocaleString("zh-CN")} 条，可追溯明细 {v4WukongSampleProvenance.detailReviewCount.toLocaleString("zh-CN")} 条；分析推导用于方向性判断，Mock演示用于内部流程结构。</span>
        </div>
      </div>
    </div>
  );
}

function DistributionCard({ title, data, tone, className }: { title: string; data: V4DistributionPoint[]; tone: V4Tone; className?: string }) {
  const max = Math.max(...data.map((item) => item.value), 1);
  return (
    <GlassCard className={cn("v4-workspace-card", className)} tone={tone}>
      <PanelHeader eyebrow="Distribution" title={title} chips={<StatusChip source={data[0]?.source ?? "mock"} />} />
      <div className="v4-distribution-bars">
        {data.length ? data.map((item) => (
          <div key={item.label} className="v4-distribution-row" title={`${item.label}: ${item.value}`}>
            <span><strong>{item.label}</strong><small>{item.rate !== undefined ? `${item.rate}%` : item.secondary !== undefined ? `${item.secondary}` : ""}</small></span>
            <i><b style={{ width: `${Math.max(4, (item.value / max) * 100)}%` }} /></i>
            <StatusChip source={item.source} />
          </div>
        )) : <p className="v4-empty-state">暂无数据，等待未来接入。</p>}
      </div>
    </GlassCard>
  );
}

function TagChip({ tag }: { tag: V4TagDefinition }) {
  return <StatusChip tone={tag.tone} title={`${tag.label} · ${tag.description}`}>{tag.label}</StatusChip>;
}

function OwnerRoleChip({ role }: { role: string }) {
  return <TagChip tag={getV4Tag("ownerRole", role)} />;
}

function ChecklistList({ items }: { items: V4ChecklistItem[] }) {
  return <div className="v4-workspace-list">{items.map((item) => <div key={item.id} className={cn("v4-checklist-row", `v4-tone-${v4SourceTone[item.source]}`)}><span><strong>{item.title}</strong><small>{item.ownerRole} · {item.detail}</small></span><span className="v4-signal-tags"><OwnerRoleChip role={item.ownerRole} /><TagChip tag={getV4Tag("status", item.status)} /><StatusChip source={item.source} /></span></div>)}</div>;
}

function FeedbackRow({ item }: { item: V4FeedbackItem }) {
  const quadrant = item.quadrantId && item.quadrantId !== "future" ? playerSegmentMeta[item.quadrantId] : undefined;
  const meta = [
    item.reviewId ? `评论 ${item.reviewId}` : undefined,
    item.recommendation ? `推荐状态：${item.recommendation}` : undefined,
    item.playtimeHours !== undefined ? `${item.playtimeHours}h` : undefined,
    quadrant?.title,
  ].filter(Boolean).join(" · ");
  return (
    <div className={cn("v4-workspace-row", `v4-tone-${sentimentTone(item.sentiment)}`)}>
      <span>
        <strong>{item.topic}</strong>
        <small>{item.date} · {meta}</small>
        <small>{item.summary}</small>
        {item.dataBoundary ? <small>{item.dataBoundary}</small> : null}
      </span>
      <span className="v4-signal-tags">
        <StatusChip tone={sentimentTone(item.sentiment)}>{v4TagLabels.sentiment[item.sentiment]}</StatusChip>
        {quadrant ? <TagChip tag={getV4Tag("category", quadrant.title)} /> : null}
        <StatusChip source={item.source} />
      </span>
    </div>
  );
}

type InfoListItem = {
  title: string;
  detail: string;
  source: V4SourceType;
  tone?: V4Tone;
  tags?: ReactNode;
  selected?: boolean;
  onSelect?: () => void;
};

function InfoList({ items, showSource = true }: { items: InfoListItem[]; showSource?: boolean }) {
  return (
    <div className="v4-workspace-list">
      {items.map((item, index) => {
        const tags = item.tags ?? (showSource ? <StatusChip source={item.source} /> : null);
        const content = (
          <>
            <span><strong>{item.title}</strong><small>{item.detail}</small></span>
            {tags ? <span className="v4-signal-tags">{tags}</span> : null}
          </>
        );
        const className = cn("v4-info-row", item.onSelect && "is-interactive", item.selected && "is-selected", `v4-tone-${item.tone ?? v4SourceTone[item.source]}`);
        if (item.onSelect) {
          return (
            <button key={`${item.title}-${index}`} type="button" className={className} onClick={item.onSelect} title={item.detail}>
              {content}
            </button>
          );
        }
        return (
          <div key={`${item.title}-${index}`} className={className}>{content}</div>
        );
      })}
    </div>
  );
}

function FooterLegend({ project, updatedAt, onRefresh }: { project: V4ProjectConfig; updatedAt: string; onRefresh: () => void }) {
  return (
    <footer className="v4-footer-legend">
      <div className="v4-legend-list">{v4LegendItems.map((item) => <StatusChip key={item.label} tone={item.tone} title={item.description}>{item.label}</StatusChip>)}</div>
      <div className="v4-footer-meta"><span>{project.displayNameCn} · 数据更新 {updatedAt}</span><button type="button" onClick={onRefresh}>刷新数据</button></div>
    </footer>
  );
}

function PanelHeader({ eyebrow, title, action, onAction, chips }: { eyebrow: string; title: string; action?: string; onAction?: () => void; chips?: ReactNode }) {
  return (
    <div className="v4-panel-header">
      <div><small>{eyebrow}</small><strong>{title}</strong></div>
      <div className="v4-panel-actions">{chips}{action && onAction ? <button type="button" onClick={onAction}>{action}</button> : null}</div>
    </div>
  );
}

function createRouteAction(route: V4NavKey | undefined, onOpen: (view: V4NavKey) => void): (() => void) | undefined {
  if (!route) return undefined;
  return () => onOpen(route);
}

function ChartFrame({ label, source, children }: { label: string; source: V4SourceType; children: ReactNode }) {
  return <div className="v4-chart-box" title={`${label} · ${v4TagLabels.source[source]}`}>{children}</div>;
}

function ChartTooltip({ active, payload, label, source }: { active?: boolean; payload?: Array<{ name?: string; value?: number | string; color?: string; dataKey?: string }>; label?: string | number; source: V4SourceType }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="v4-chart-tooltip">
      <strong>{label}</strong>
      {payload.map((entry) => <span key={`${entry.dataKey}-${entry.name}`}><i style={{ background: entry.color }} />{entry.name ?? entry.dataKey}: {entry.value}</span>)}
      <em>{v4TagLabels.source[source]}</em>
    </div>
  );
}

function workspaceMeta(activeView: V4NavKey, project: V4ProjectConfig) {
  const map: Record<V4NavKey, { eyebrow: string; title: string; description: string }> = {
    dashboard: { eyebrow: "Project Overview", title: "项目总览", description: "当前项目 KPI、洞察、信号、问题和工作流入口。" },
    project: { eyebrow: "Project Overview", title: "项目概览", description: "项目基础信息、生命周期、关键 KPI、核心风险与机会。" },
    analytics: { eyebrow: "Data Analytics", title: "数据分析", description: project.id === "wukong" ? `整合公开营销数据、销量锚点、${v4WukongSampleProvenance.sourceName}、趋势、主题、问题和情绪分布。` : "展示预发行外部热度、内容准备、风险类型和未来接入说明。" },
    issues: { eyebrow: "Issue & Ticket Hub", title: "问题与工单中心", description: "把问题识别、证据、优先级、负责人、行动工单、状态和复盘放在同一工作台。" },
    actions: { eyebrow: "Issue & Ticket Hub", title: "问题与工单中心", description: "行动工单已并入问题与工单中心，保留来源洞察、证据、Owner、状态、截止时间和复盘。" },
    release: { eyebrow: "Timeline & Review", title: "版本时间线与复盘", description: "项目时间线、构建健康、发布检查清单、进入下版本问题和复盘输出。" },
    signals: { eyebrow: "External Signals", title: "外部信号", description: "External Signal Radar、行业新闻、竞品动态、平台活动、KOL / 社区热点及关联入口。" },
    content: { eyebrow: "Business & Content", title: "商务与内容管理", description: "Brief Generator、FAQ 草案、KOL 选题、媒体 Brief、UGC 建议和传播素材机会。" },
    feedback: { eyebrow: "Player Feedback", title: "玩家反馈", description: project.id === "wukong" ? "玩家反馈样本、主题、问题抽取和社区动作建议。" : "预发行阶段未接入真实玩家反馈。" },
    owners: { eyebrow: "Team & Review", title: "团队责任与复盘", description: "团队责任视图、团队筛选、问题状态、阻塞项、协作建议、会议纪要和周期复盘。" },
    report: { eyebrow: "Executive Summary", title: "管理层摘要", description: "面向管理层的核心发现、对应行动、数据边界和复盘输出。" },
    settings: { eyebrow: "Data Assets & Method", title: "数据资产与方法说明", description: "Data Catalog、Data Quality、Future Integrations、标签颜色逻辑和真实 / 推导 / Mock 边界。" },
  };
  return map[activeView];
}

function buildRoleViewOptions(project: V4ProjectConfig): V4Option[] {
  return [
    { label: "全局管理视角", value: "all", title: "跨团队查看全部数据、风险、工单和复盘输出。" },
    ...project.owners.map((owner) => ({
      label: owner.role,
      value: owner.id,
      title: rolePermissionSummary(owner, project),
    })),
  ];
}

function rolePermissionSummary(owner: V4Owner | undefined, project: V4ProjectConfig) {
  if (!owner) return "全局管理视角：查看全部页面和跨团队工作流，不改变左侧导航。";
  const workflow = workflowForOwner(owner, project);
  return `${owner.role}：优先显示 ${owner.focus}；权限范围覆盖 ${owner.responsibility}；协作对象 ${owner.collaborators.join(" / ")}；默认工作流 ${workflow.title}。`;
}

function prioritizeOwners(owners: V4Owner[], activeOwner?: V4Owner) {
  if (!activeOwner) return owners;
  return owners
    .map((owner, index) => ({ owner, index, score: owner.id === activeOwner.id ? 100 : ownerMatchesText(activeOwner, `${owner.role} ${owner.roleEn} ${owner.focus} ${owner.responsibility} ${owner.collaborators.join(" ")}`) ? 40 : 0 }))
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map((item) => item.owner);
}

function prioritizeByOwner<T>(items: T[], activeOwner: V4Owner | undefined, getText: (item: T) => string) {
  if (!activeOwner) return items;
  return items
    .map((item, index) => ({ item, index, score: ownerMatchScore(activeOwner, getText(item)) }))
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map((entry) => entry.item);
}

function ownerMatchesText(owner: V4Owner, text: string) {
  return ownerMatchScore(owner, text) > 0;
}

function ownerMatchScore(owner: V4Owner, text: string) {
  const normalizedText = text.toLowerCase();
  const keywords = roleKeywords(owner);
  return keywords.reduce((score, keyword) => {
    if (!keyword) return score;
    const normalizedKeyword = keyword.toLowerCase();
    if (!normalizedKeyword || !normalizedText.includes(normalizedKeyword)) return score;
    if (keyword === owner.role) return Math.max(score, 100);
    if (owner.collaborators.includes(keyword)) return Math.max(score, 64);
    return Math.max(score, 36);
  }, 0);
}

function roleKeywords(owner: V4Owner) {
  const roleRoot = owner.role.replace(/负责人|协同/g, "").trim();
  const fragments = `${owner.focus} ${owner.responsibility}`
    .split(/[、，,。/与和\s]+/)
    .map((item) => item.trim())
    .filter((item) => item.length >= 2 && !["问题", "反馈", "状态", "准备", "推进", "输出"].includes(item));
  return Array.from(new Set([owner.role, roleRoot.length >= 2 ? roleRoot : "", owner.roleEn, ...owner.collaborators, ...fragments].filter(Boolean)));
}

function actionOwnerText(item: V4ActionItem) {
  return `${item.ownerRole} ${item.finding} ${item.action} ${item.nextAction} ${item.nextStep} ${item.category} ${workflowLabels[item.workflowId]}`;
}

function issueOwnerText(item: V4Issue) {
  return `${item.owner} ${item.title} ${item.type} ${item.action} ${item.nextStep ?? ""} ${item.evidence}`;
}

function workflowForOwner(owner: V4Owner, project: V4ProjectConfig): { title: string; description: string; routeKey: V4NavKey; icon: string; disabledReason?: string } {
  const roleText = `${owner.role} ${owner.roleEn} ${owner.focus} ${owner.responsibility}`;

  if (/技术|Tech|构建|性能|崩溃|配置|版本/.test(roleText)) {
    return { title: "版本稳定与技术验证", description: owner.focus, routeKey: "release", icon: "package" };
  }
  if (/制作|项目|Producer|Project/.test(roleText)) {
    return { title: "问题工单编排与复盘", description: owner.focus, routeKey: "issues", icon: "calendar" };
  }
  if (/策划|Design|战斗|体验|引导/.test(roleText)) {
    return { title: "体验问题拆解", description: owner.focus, routeKey: "issues", icon: "alert" };
  }
  if (/发行|Publishing|媒体|Brief|KOL|预热/.test(roleText)) {
    return { title: "外部信号与发行准备", description: owner.focus, routeKey: "signals", icon: "radar" };
  }
  if (/社区|客服|Community|Support|FAQ|UGC|玩家/.test(roleText)) {
    const feedbackDisabled = project.disabledModules.feedback;
    return {
      title: feedbackDisabled ? "内容解释与社区准备" : "玩家反馈与社区回应",
      description: owner.focus,
      routeKey: feedbackDisabled ? "content" : "feedback",
      icon: feedbackDisabled ? "file" : "message",
      disabledReason: undefined,
    };
  }
  if (/数据|Data|样本|边界|主题/.test(roleText)) {
    return { title: "数据质量与指标解释", description: owner.focus, routeKey: "analytics", icon: "chart" };
  }
  return { title: "管理层报告与复盘", description: owner.focus, routeKey: "report", icon: "clipboard" };
}

function getDefaultTimelineId(project: V4ProjectConfig) {
  return project.timeline.find((item) => item.status === "active")?.id ?? project.timeline[0]?.id ?? "";
}

function buildOverviewKpis(project: V4ProjectConfig) {
  if (project.id === "wukong") {
    return [
      { title: "推荐率", value: project.kpis.find((item) => item.key === "sentiment")?.value ?? "--", caption: "真实样本", tone: "jade" as const, routeKey: "analytics" as const },
      { title: "待处理问题", value: project.kpis.find((item) => item.key === "issues")?.value ?? "--", caption: "分析推导", tone: "amber" as const, routeKey: "issues" as const },
      { title: "高优先级", value: String(project.issues.filter((item) => item.severity === "high").length), caption: "需复核", tone: "red" as const, routeKey: "issues" as const },
      { title: "外部信号", value: String(project.signals.length), caption: "环境扫描", tone: "purple" as const, routeKey: "signals" as const },
    ];
  }
  return [
    { title: "研发进度", value: project.kpis.find((item) => item.key === "progress")?.value ?? "--", caption: "Mock演示", tone: "red" as const, routeKey: "release" as const },
    { title: "内容准备度", value: project.kpis.find((item) => item.key === "content")?.value ?? "--", caption: "未来接入", tone: "gold" as const, routeKey: "content" as const },
    { title: "文化风险", value: String(project.issues.filter((item) => item.severity === "high").length), caption: "待复核", tone: "amber" as const, routeKey: "issues" as const },
    { title: "外部信号", value: String(project.signals.length), caption: "预发行扫描", tone: "purple" as const, routeKey: "signals" as const },
  ];
}

type ProjectOverviewFocus = {
  riskTitle: string;
  riskRoute: V4NavKey;
  riskIssueId?: string;
  opportunityTitle: string;
  opportunityRoute: V4NavKey;
};

const overviewSeverityRank: Record<V4Severity, number> = { high: 3, medium: 2, low: 1 };
const overviewPriorityRank: Record<V4Priority, number> = { high: 3, medium: 2, low: 1 };

function buildProjectOverviewFocus(project: V4ProjectConfig): ProjectOverviewFocus {
  const riskIssue = [...project.issues]
    .filter((issue) => !isOtherFeedbackIssue(issue))
    .sort((a, b) => overviewIssueRiskScore(b) - overviewIssueRiskScore(a))[0];
  const riskReport = project.reports.find((item) => item.kind === "risk");
  const opportunityReport = project.reports.find((item) => item.kind === "opportunity");
  const positiveSignal = project.signals.find((item) => item.sentiment === "positive");

  return {
    riskTitle: riskIssue?.title ?? riskReport?.summary ?? riskReport?.title ?? "暂无高风险项",
    riskRoute: riskIssue ? "issues" : riskReport ? "report" : "dashboard",
    riskIssueId: riskIssue?.id,
    opportunityTitle: opportunityReport?.summary ?? opportunityReport?.title ?? positiveSignal?.title ?? project.insights[0]?.title ?? "暂无核心机会",
    opportunityRoute: opportunityReport ? "report" : positiveSignal ? "signals" : "dashboard",
  };
}

function overviewIssueRiskScore(issue: V4Issue) {
  return overviewSeverityRank[issue.severity] * 10 + overviewPriorityRank[issue.priority];
}

function isOtherFeedbackIssue(issue: V4Issue) {
  return /其他反馈/.test([issue.title, issue.type, issue.evidence, issue.action, issue.detail].join(" "));
}

function kpiIcon(key: string) {
  if (key.includes("issue") || key.includes("negative")) return "alert";
  if (key.includes("owner")) return "users";
  if (key.includes("signal") || key.includes("content")) return "radar";
  if (key.includes("health") || key.includes("progress")) return "package";
  return "layout";
}

function timeRangeLabel(value: string) {
  return v4TimeRangeOptions.find((option) => option.value === value)?.label ?? "本周";
}

function categoryTone(category: V4ExternalSignal["category"]): V4Tone {
  if (category === "tech") return "cyan";
  if (category === "community") return "jade";
  if (category === "policy" || category === "risk") return "red";
  if (category === "publishing" || category === "content") return "purple";
  return "gold";
}

function sentimentTone(sentiment: V4ExternalSignal["sentiment"]): V4Tone {
  if (sentiment === "positive") return "jade";
  if (sentiment === "negative") return "red";
  return "slate";
}

function severityTone(severity: V4Issue["severity"]): V4Tone {
  if (severity === "high") return "red";
  if (severity === "medium") return "amber";
  return "cyan";
}

function priorityTone(priority: V4Issue["priority"]): V4Tone {
  if (priority === "high") return "red";
  if (priority === "medium") return "amber";
  return "cyan";
}

function ownerStatusTone(status: V4OwnerStatus): V4Tone {
  if (status === "at_risk" || status === "blocked") return "red";
  if (status === "pending") return "amber";
  return "jade";
}
