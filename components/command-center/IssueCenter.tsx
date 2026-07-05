import type { Issue, IssueStatus, RiskTag, TeamOwner } from "@/types/issue";
import { EmptyState } from "@/components/shared/EmptyState";
import { SemanticTag } from "@/components/shared/SemanticTag";
import { SectionCard } from "@/components/shared/SectionCard";
import { getIssueCardClassName } from "@/lib/mappings/riskMappings";
import { issueStatuses } from "@/lib/mappings/statusMappings";
import { cn } from "@/lib/utils";

const ALL_STATUS = "全部" as const;

type IssueStatusFilter = IssueStatus | typeof ALL_STATUS;

type IssueCenterProps = {
  issues: Issue[];
  selectedTeams: TeamOwner[];
  activeRisk: RiskTag | typeof ALL_STATUS;
  selectedIssueStatus: IssueStatusFilter;
  selectedIssueId?: string;
  onIssueSelect: (issue: Issue) => void;
  onTeamToggle: (team: TeamOwner) => void;
  onRiskSelect: (risk: RiskTag | typeof ALL_STATUS) => void;
  onIssueStatusChange: (status: IssueStatusFilter) => void;
  onClearFilters: () => void;
};

export function IssueCenter({
  issues,
  selectedTeams,
  activeRisk,
  selectedIssueStatus,
  selectedIssueId,
  onIssueSelect,
  onTeamToggle,
  onRiskSelect,
  onIssueStatusChange,
  onClearFilters,
}: IssueCenterProps) {
  const hasWorkflowFilter =
    selectedTeams.length > 0 || activeRisk !== ALL_STATUS || selectedIssueStatus !== ALL_STATUS;
  const emptyMessage =
    selectedTeams.length > 0
      ? "当前团队筛选下暂无相关工单。"
      : selectedIssueStatus !== ALL_STATUS
        ? "当前状态筛选下暂无工单。"
        : "当前筛选条件下暂无需要处理的工单。";

  return (
    <SectionCard
      title="行动工单中心 / Issue Center"
      subtitle="由评论样本和规则推导生成结构化问题单；状态、截止时间和备注均为 Mock 流程演示。"
      sourceType="derived"
      action={
        <div className="flex flex-wrap items-center justify-end gap-2">
          <label className="flex items-center gap-2 text-xs text-slate-400">
            <span className="whitespace-nowrap">状态筛选</span>
            <select
              value={selectedIssueStatus}
              onChange={(event) => onIssueStatusChange(event.target.value as IssueStatusFilter)}
              className="ops-filter-select ops-focus-ring h-9 rounded-md border border-cyan-300/35 bg-slate-950/80 px-3 py-1 text-xs font-medium text-cyan-50 shadow-[0_0_18px_rgba(34,211,238,0.08)] outline-none transition hover:border-cyan-300/60"
              aria-label="状态筛选"
            >
              <option value={ALL_STATUS}>全部状态</option>
              {issueStatuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </label>
          {hasWorkflowFilter ? (
            <button
              type="button"
              onClick={onClearFilters}
              className="ops-focus-ring rounded-md border border-cyan-300/30 bg-cyan-300/10 px-3 py-2 text-xs text-cyan-100 transition hover:border-cyan-300/55"
            >
              清除筛选
            </button>
          ) : null}
        </div>
      }
    >
      {hasWorkflowFilter ? (
        <div className="mb-4 flex flex-wrap items-center gap-2">
          {selectedTeams.map((team) => (
            <SemanticTag key={team} kind="team" value={team} active onClick={() => onTeamToggle(team)}>
              {`团队：${team}`}
            </SemanticTag>
          ))}
          {activeRisk !== ALL_STATUS ? (
            <SemanticTag kind="risk" value={activeRisk} active onClick={() => onRiskSelect(ALL_STATUS)}>
              {`风险：${activeRisk}`}
            </SemanticTag>
          ) : null}
          {selectedIssueStatus !== ALL_STATUS ? (
            <SemanticTag kind="status" value={selectedIssueStatus} active onClick={() => onIssueStatusChange(ALL_STATUS)}>
              {`状态：${selectedIssueStatus}`}
            </SemanticTag>
          ) : null}
        </div>
      ) : null}

      {issues.length ? (
        <div className="grid gap-3">
          {issues.map((issue) => {
            const isSelected = selectedIssueId === issue.id;

            return (
              <article
                key={issue.id}
                onClick={() => onIssueSelect(issue)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    onIssueSelect(issue);
                  }
                }}
                role="button"
                tabIndex={0}
                className={cn(
                  "ops-focus-ring rounded-lg border p-4 pl-5 text-left",
                  getIssueCardClassName(issue),
                  isSelected && "is-selected",
                )}
                aria-pressed={isSelected}
              >
                <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <SemanticTag kind="category" value="工单编号">
                        {issue.issue_id}
                      </SemanticTag>
                      {isSelected ? (
                        <SemanticTag kind="status" value="验证中" active>
                          当前查看
                        </SemanticTag>
                      ) : null}
                      <SemanticTag kind="impact" value={issue.impactLevel}>{`影响：${issue.impactLevel}`}</SemanticTag>
                      <SemanticTag kind="priority" value={issue.impactLevel}>{`优先级：${issue.impactLevel}`}</SemanticTag>
                      <SemanticTag
                        kind="status"
                        value={issue.status}
                        active={selectedIssueStatus === issue.status}
                        onClick={() => onIssueStatusChange(selectedIssueStatus === issue.status ? ALL_STATUS : issue.status)}
                      >
                        {`状态：${issue.status}`}
                      </SemanticTag>
                    </div>
                    <h3 className="mt-3 text-base font-semibold text-white">{issue.title}</h3>
                    <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-300">{issue.representativeReview.content}</p>
                  </div>
                  <div className="grid min-w-[220px] gap-2 text-xs text-slate-400 lg:justify-items-end">
                    <span>{`主题：${issue.topic}`}</span>
                    <SemanticTag kind="issueType" value={issue.type}>
                      {issue.type}
                    </SemanticTag>
                    <span>{`相关评论：${issue.reviewCount.toLocaleString("zh-CN")} 条`}</span>
                    <SemanticTag
                      kind="team"
                      value={issue.owner}
                      active={selectedTeams.includes(issue.owner)}
                      onClick={() => onTeamToggle(issue.owner)}
                    >
                      {`负责人：${issue.owner}`}
                    </SemanticTag>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {issue.riskTags.map((tag) => (
                    <SemanticTag
                      key={tag}
                      kind="risk"
                      value={tag}
                      active={activeRisk === tag}
                      onClick={() => onRiskSelect(activeRisk === tag ? ALL_STATUS : tag)}
                    >
                      {tag}
                    </SemanticTag>
                  ))}
                  <SemanticTag kind="evidence" value={issue.evidenceStrength}>{`证据：${issue.evidenceStrength}`}</SemanticTag>
                  {issue.needsEscalation ? (
                    <SemanticTag kind="priority" value="高优先级" active>
                      需要升级
                    </SemanticTag>
                  ) : null}
                  {issue.entersVersionReview ? (
                    <SemanticTag kind="action" value="进入复盘">
                      进入版本复盘
                    </SemanticTag>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <EmptyState message={emptyMessage} />
      )}
    </SectionCard>
  );
}
