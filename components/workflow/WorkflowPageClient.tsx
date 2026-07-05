"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { CommandCore } from "@/components/command-center/CommandCore";
import { DataCatalog } from "@/components/command-center/DataCatalog";
import { DecisionBrief } from "@/components/command-center/DecisionBrief";
import { DiagnosisPanel } from "@/components/command-center/DiagnosisPanel";
import { ExternalSignalRadar } from "@/components/command-center/ExternalSignalRadar";
import { FutureDataPanel } from "@/components/command-center/FutureDataPanel";
import { IssueCenter } from "@/components/command-center/IssueCenter";
import { IssueDetailDrawer } from "@/components/command-center/IssueDetailDrawer";
import { OwnerView } from "@/components/command-center/OwnerView";
import { PlayerQuadrant } from "@/components/command-center/PlayerQuadrant";
import { PreReleaseWorkflowPanel } from "@/components/command-center/PreReleaseWorkflowPanel";
import { ProjectDataUnavailablePanel } from "@/components/command-center/ProjectDataUnavailablePanel";
import { ProjectTimeline } from "@/components/command-center/ProjectTimeline";
import { PublishingBriefGenerator } from "@/components/command-center/PublishingBriefGenerator";
import { ReviewOutput } from "@/components/command-center/ReviewOutput";
import { RoleViewSwitcher } from "@/components/command-center/RoleViewSwitcher";
import { ProjectSelector } from "@/components/command-center/ProjectSelector";
import { DataSourceBadge } from "@/components/DataSourceBadge";
import { SemanticTag } from "@/components/shared/SemanticTag";
import { workflowRouteById, type WorkflowId } from "@/lib/config/workflowRoutes";
import { teamOwners } from "@/lib/mappings/teamMappings";
import { gameProjects } from "@/lib/mock/mockProjects";
import { getRoleWorkspace, roleWorkspaces } from "@/lib/mappings/roleWorkspace";
import { buildProjectTimeline } from "@/lib/workflow/buildProjectTimeline";
import { ALL_WORKFLOW_FILTER, prepareCommandCenterModel } from "@/lib/workflow/prepareCommandCenterModel";
import { useDashboardFilters } from "@/hooks/useDashboardFilters";
import type { DashboardFilters, DashboardViewData } from "@/types/dashboard";
import type { Issue, IssueStatus, RiskTag, TeamOwner } from "@/types/issue";
import type { GameProjectId } from "@/types/project";
import type { RoleView } from "@/types/workflow";

type WorkflowSearchParams = {
  project?: string;
  role?: string;
  focus?: string;
  priority?: string;
  status?: string;
  team?: string;
  signal?: string;
  brief?: string;
};

type WorkflowPageClientProps = {
  dashboardData: DashboardViewData;
  workflow: WorkflowId;
  initialSearchParams: WorkflowSearchParams;
};

type IssueStatusFilter = IssueStatus | typeof ALL_WORKFLOW_FILTER;

export function WorkflowPageClient({ dashboardData, workflow, initialSearchParams }: WorkflowPageClientProps) {
  const defaultFilters = dashboardData.filters.defaults;
  const {
    filters,
    selectedReviewId,
    setFilters,
    setSelectedReviewId,
    updateTopicFilter,
    updateUserSegmentFilter,
    resetDashboardState,
  } = useDashboardFilters(defaultFilters);
  const [activeProjectId, setActiveProjectId] = useState<GameProjectId>(() => parseProject(initialSearchParams.project));
  const [activeRole, setActiveRole] = useState<RoleView>(() => parseRole(initialSearchParams.role));
  const [selectedTeams, setSelectedTeams] = useState<TeamOwner[]>(() => parseTeamFilter(initialSearchParams.team));
  const [activeRisk, setActiveRisk] = useState<RiskTag | typeof ALL_WORKFLOW_FILTER>(ALL_WORKFLOW_FILTER);
  const [selectedIssueStatus, setSelectedIssueStatus] = useState<IssueStatusFilter>(() =>
    initialSearchParams.focus === "status_pending" || initialSearchParams.status === "pending" ? "待验证" : ALL_WORKFLOW_FILTER,
  );
  const [selectedIssueId, setSelectedIssueId] = useState<string | undefined>();
  const [selectedSignalId, setSelectedSignalId] = useState<string | undefined>(initialSearchParams.signal);
  const [generatedBriefSignalIds, setGeneratedBriefSignalIds] = useState<string[]>([]);
  const [timelineSignalIds, setTimelineSignalIds] = useState<string[]>([]);
  const [linkedIssueSignalIds, setLinkedIssueSignalIds] = useState<string[]>([]);
  const issueDetailRef = useRef<HTMLDivElement>(null);

  const model = useMemo(
    () =>
      prepareCommandCenterModel({
        dashboardData,
        filters,
        activeProjectId,
        activeRole,
        selectedTeams,
        activeRisk,
        selectedIssueStatus,
        generatedBriefSignalIds,
      }),
    [activeProjectId, activeRisk, activeRole, dashboardData, filters, generatedBriefSignalIds, selectedIssueStatus, selectedTeams],
  );
  const timeline = useMemo(
    () =>
      buildProjectTimeline({
        project: model.activeProject,
        reviews: model.projectReviews,
        issues: model.roleIssues,
        signals: model.roleSignals,
        timelineSignalIds,
      }),
    [model.activeProject, model.projectReviews, model.roleIssues, model.roleSignals, timelineSignalIds],
  );
  const roleWorkspace = getRoleWorkspace(activeRole);

  useEffect(() => {
    if (model.visibleIssues.length === 0) {
      if (selectedIssueId !== undefined) {
        setSelectedIssueId(undefined);
      }
      return;
    }

    if (!selectedIssueId || !model.visibleIssues.some((issue) => issue.id === selectedIssueId)) {
      setSelectedIssueId(model.visibleIssues[0].id);
    }
  }, [model.visibleIssues, selectedIssueId]);

  useEffect(() => {
    if (model.roleSignals.length === 0) {
      setSelectedSignalId(undefined);
      return;
    }

    if (!selectedSignalId || !model.roleSignals.some((signal) => signal.signal_id === selectedSignalId)) {
      setSelectedSignalId(model.roleSignals[0].signal_id);
    }
  }, [model.roleSignals, selectedSignalId]);

  const selectedIssue = model.visibleIssues.find((issue) => issue.id === selectedIssueId) ?? model.visibleIssues[0];
  const route = workflowRouteById[workflow];
  const shellThemeClass = model.activeProject.id === "black-myth-zhongkui" ? "ops-theme-zhongkui" : "ops-theme-wukong";

  useEffect(() => {
    document.documentElement.dataset.opsProject = model.activeProject.id;
  }, [model.activeProject.id]);

  const updateFilters = (nextFilters: DashboardFilters) => {
    setFilters(nextFilters);
    clearWorkflowFilters();
    setSelectedIssueId(undefined);
  };

  const resetAll = () => {
    resetDashboardState();
    clearWorkflowFilters();
    setSelectedIssueId(undefined);
  };

  const clearWorkflowFilters = () => {
    setSelectedTeams([]);
    setActiveRisk(ALL_WORKFLOW_FILTER);
    setSelectedIssueStatus(ALL_WORKFLOW_FILTER);
  };

  const switchProject = (projectId: GameProjectId) => {
    setActiveProjectId(projectId);
    clearWorkflowFilters();
    setSelectedIssueId(undefined);
    setSelectedSignalId(undefined);
  };

  const toggleTeam = (team: TeamOwner) => {
    setSelectedTeams((currentTeams) =>
      currentTeams.includes(team) ? currentTeams.filter((currentTeam) => currentTeam !== team) : [...currentTeams, team],
    );
    setSelectedIssueId(undefined);
  };

  const selectIssue = (issue: Issue) => {
    setSelectedIssueId(issue.id);
    setSelectedReviewId(issue.representativeReview.id);
    window.requestAnimationFrame(() => {
      issueDetailRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  return (
    <div className={`ops-theme-shell ${shellThemeClass} mx-auto max-w-[1720px] space-y-5`}>
      <WorkflowHeader
        title={route.title}
        description={route.description}
        projectName={model.activeProject.name}
        role={activeRole}
        focus={initialSearchParams.focus}
      />

      <ProjectSelector projects={gameProjects} activeProject={model.activeProject} onProjectChange={switchProject} />
      <RoleViewSwitcher activeRole={activeRole} onRoleChange={setActiveRole} />

      {workflow === "overview" ? (
        <div className="grid gap-5 xl:grid-cols-[1.05fr_0.95fr]">
          <CommandCore
            project={model.activeProject}
            role={activeRole}
            overview={model.situationOverview}
            boundary={model.boundary}
            issues={model.roleIssues}
            owners={model.ownerSummaries}
            briefs={model.briefs}
            signals={model.roleSignals}
          />
          <DataCatalog items={model.dataCatalogItems} quality={model.dataQuality} />
        </div>
      ) : null}

      {workflow === "issues" ? (
        model.isLaunchedProject ? (
          <div className="grid gap-5 xl:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
            <div className="space-y-5">
              <DiagnosisPanel
                filters={filters}
                options={{
                  recommendations: dashboardData.filters.recommendations,
                  sentiments: dashboardData.filters.sentiments,
                  topics: dashboardData.filters.topics,
                  userSegments: dashboardData.filters.userSegments,
                  urgencies: dashboardData.filters.urgencies,
                  dateRanges: dashboardData.filters.dateRanges,
                }}
                reviews={model.projectReviews}
                playtimeDistribution={model.playtimeDistribution}
                topicDistribution={model.topicDistribution}
                onFiltersChange={updateFilters}
                onResetFilters={resetAll}
                onTopicClick={(topic) => {
                  updateTopicFilter(topic);
                  clearWorkflowFilters();
                  setSelectedIssueId(undefined);
                }}
                onSegmentClick={(segment) => {
                  updateUserSegmentFilter(segment);
                  clearWorkflowFilters();
                  setSelectedIssueId(undefined);
                }}
              />
              <PlayerQuadrant
                reviews={model.projectReviews}
                selectedReviewId={selectedReviewId}
                activeQuadrant={filters.quadrant}
                onQuadrantSelect={(quadrant) => updateFilters({ ...filters, quadrant })}
                onReviewClick={setSelectedReviewId}
              />
            </div>
            <div className="space-y-5">
              <IssueCenter
                issues={model.visibleIssues}
                selectedTeams={selectedTeams}
                activeRisk={activeRisk}
                selectedIssueStatus={selectedIssueStatus}
                selectedIssueId={selectedIssue?.id}
                onIssueSelect={selectIssue}
                onTeamToggle={toggleTeam}
                onRiskSelect={(risk) => {
                  setActiveRisk(risk);
                  setSelectedIssueId(undefined);
                }}
                onIssueStatusChange={(status) => {
                  setSelectedIssueStatus(status);
                  setSelectedIssueId(undefined);
                }}
                onClearFilters={() => {
                  clearWorkflowFilters();
                  setSelectedIssueId(undefined);
                }}
              />
              <div ref={issueDetailRef} className="scroll-mt-5">
                <IssueDetailDrawer issue={selectedIssue} />
              </div>
            </div>
          </div>
        ) : (
          <div className="grid gap-5 xl:grid-cols-[1.05fr_0.95fr]">
            <PreReleaseWorkflowPanel project={model.activeProject} signals={model.projectSignals} linkedIssueSignalIds={linkedIssueSignalIds} />
            <ProjectDataUnavailablePanel project={model.activeProject} title="玩家策略四象限 / 未启用" />
          </div>
        )
      ) : null}

      {workflow === "owners" ? (
        <div className="space-y-5">
          <OwnerView
            teams={model.ownerSummaries}
            selectedTeams={selectedTeams}
            focusTeams={roleWorkspace.teams}
            onToggleTeam={toggleTeam}
            onClearTeams={() => {
              setSelectedTeams([]);
              setSelectedIssueId(undefined);
            }}
          />
          {model.isLaunchedProject ? (
            <IssueCenter
              issues={model.visibleIssues}
              selectedTeams={selectedTeams}
              activeRisk={activeRisk}
              selectedIssueStatus={selectedIssueStatus}
              selectedIssueId={selectedIssue?.id}
              onIssueSelect={selectIssue}
              onTeamToggle={toggleTeam}
              onRiskSelect={(risk) => setActiveRisk(risk)}
              onIssueStatusChange={setSelectedIssueStatus}
              onClearFilters={clearWorkflowFilters}
            />
          ) : (
            <PreReleaseWorkflowPanel project={model.activeProject} signals={model.projectSignals} linkedIssueSignalIds={linkedIssueSignalIds} />
          )}
        </div>
      ) : null}

      {workflow === "signals" ? (
        <ExternalSignalRadar
          signals={model.roleSignals}
          selectedSignalId={selectedSignalId}
          generatedBriefSignalIds={generatedBriefSignalIds}
          timelineSignalIds={timelineSignalIds}
          linkedIssueSignalIds={linkedIssueSignalIds}
          onSignalSelect={setSelectedSignalId}
          onGenerateBrief={(signalId) => setGeneratedBriefSignalIds((ids) => addUnique(ids, signalId))}
          onAddTimeline={(signalId) => setTimelineSignalIds((ids) => addUnique(ids, signalId))}
          onLinkIssue={(signalId) => setLinkedIssueSignalIds((ids) => addUnique(ids, signalId))}
        />
      ) : null}

      {workflow === "publishing" ? (
        <div className="grid gap-5 xl:grid-cols-[1fr_1fr]">
          <PublishingBriefGenerator briefs={model.briefs} />
          <DecisionBrief data={model.decisionBrief} />
        </div>
      ) : null}

      {workflow === "review" ? (
        <div className="space-y-5">
          <ProjectTimeline project={model.activeProject} role={activeRole} events={timeline.events} curvePoints={timeline.curvePoints} />
          <ReviewOutput output={model.reviewOutput} />
        </div>
      ) : null}

      {workflow === "data" ? (
        <div className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
          <DataCatalog items={model.dataCatalogItems} quality={model.dataQuality} />
          <FutureDataPanel />
        </div>
      ) : null}
    </div>
  );
}

function WorkflowHeader({
  title,
  description,
  projectName,
  role,
  focus,
}: {
  title: string;
  description: string;
  projectName: string;
  role: RoleView;
  focus?: string;
}) {
  return (
    <header className="ops-panel rounded-lg p-5">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
        <div>
          <Link href="/" className="ops-focus-ring inline-flex rounded-md border border-cyan-300/35 px-3 py-2 text-xs text-cyan-100 transition hover:border-cyan-300/65">
            返回 Command Hub
          </Link>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold text-white md:text-4xl">{title}</h1>
            <SemanticTag kind="category" value={projectName}>{projectName}</SemanticTag>
            <SemanticTag kind="category" value={role}>{role}</SemanticTag>
          </div>
          <p className="mt-2 max-w-4xl text-sm leading-6 text-slate-400">{description}</p>
        </div>
        <div className="flex flex-wrap gap-2 xl:justify-end">
          {focus ? <SemanticTag kind="category" value={focus} active>{`Focus：${focus}`}</SemanticTag> : null}
          <DataSourceBadge sourceType="real" />
          <DataSourceBadge sourceType="derived" />
          <DataSourceBadge sourceType="mock" />
          <DataSourceBadge sourceType="future" />
        </div>
      </div>
    </header>
  );
}

function parseProject(value: string | undefined): GameProjectId {
  return gameProjects.some((project) => project.id === value) ? (value as GameProjectId) : "black-myth-wukong";
}

function parseRole(value: string | undefined): RoleView {
  return roleWorkspaces.some((workspace) => workspace.role === value) ? (value as RoleView) : "全部视角";
}

function parseTeamFilter(value: string | undefined): TeamOwner[] {
  return teamOwners.includes(value as TeamOwner) ? [value as TeamOwner] : [];
}

function addUnique(items: string[], item: string): string[] {
  return items.includes(item) ? items : [...items, item];
}
