import type { TeamOwner } from "@/types/issue";
import type { TeamTaskSummary } from "@/types/workflow";
import { EmptyState } from "@/components/shared/EmptyState";
import { SemanticTag } from "@/components/shared/SemanticTag";
import { SectionCard } from "@/components/shared/SectionCard";
import { teamOwners } from "@/lib/mappings/teamMappings";
import { cn } from "@/lib/utils";

type OwnerViewProps = {
  teams: TeamTaskSummary[];
  selectedTeams: TeamOwner[];
  focusTeams?: TeamOwner[];
  onToggleTeam: (team: TeamOwner) => void;
  onClearTeams: () => void;
};

export function OwnerView({ teams, selectedTeams, focusTeams = [], onToggleTeam, onClearTeams }: OwnerViewProps) {
  const visibleTeams = (selectedTeams.length > 0 ? teams.filter((team) => selectedTeams.includes(team.team)) : teams).sort(
    (a, b) => Number(focusTeams.includes(b.team)) - Number(focusTeams.includes(a.team)),
  );

  return (
    <SectionCard
      title="团队责任视图 / Owner View"
      subtitle="点击团队卡片或筛选标签后过滤行动中心相关问题；团队映射由问题类型和关键词规则推导。"
      sourceType="derived"
    >
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onClearTeams}
          className={cn(
            "ops-focus-ring rounded-md border px-3 py-2 text-xs transition",
            selectedTeams.length === 0
              ? "border-cyan-300/60 bg-cyan-300/15 text-cyan-100 shadow-[0_0_18px_rgba(34,211,238,0.12)]"
              : "border-slate-700 bg-slate-950/35 text-slate-300 hover:border-cyan-300/40",
          )}
        >
          全部团队
        </button>
        {teamOwners.map((team) => (
          <SemanticTag key={team} kind="team" value={team} active={selectedTeams.includes(team)} onClick={() => onToggleTeam(team)}>
            {team}
          </SemanticTag>
        ))}
        {selectedTeams.length > 0 ? (
          <button
            type="button"
            onClick={onClearTeams}
            className="ops-focus-ring rounded-md border border-slate-600/70 bg-slate-950/35 px-3 py-2 text-xs text-slate-300 transition hover:border-cyan-300/50 hover:text-cyan-100"
          >
            清空团队筛选
          </button>
        ) : null}
      </div>

      {visibleTeams.length ? (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {visibleTeams.map((team) => {
            const isSelected = selectedTeams.includes(team.team);
            const isRoleFocus = focusTeams.includes(team.team);

            return (
              <button
                key={team.team}
                type="button"
                onClick={() => onToggleTeam(team.team)}
                className={cn(
                  "ops-focus-ring ops-card rounded-lg p-4 text-left transition hover:border-cyan-300/45 hover:shadow-[0_0_24px_rgba(34,211,238,0.12)]",
                  isSelected && "border-cyan-300/70 shadow-[0_0_28px_rgba(34,211,238,0.18)]",
                  isRoleFocus && !isSelected && "border-cyan-300/35 bg-cyan-300/10",
                  team.highRiskCount > 0 && !isSelected && "border-amber-300/25",
                )}
                aria-pressed={isSelected}
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-white">{team.team}</h3>
                  {team.highRiskCount > 0 ? (
                    <SemanticTag kind="priority" value="高优先级" active>{`高风险 ${team.highRiskCount}`}</SemanticTag>
                  ) : null}
                  {isRoleFocus ? <SemanticTag kind="category" value="角色重点" active>角色重点</SemanticTag> : null}
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                  <Metric label="待验证" value={team.pendingCount} />
                  <Metric label="处理中" value={team.processingCount} />
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <SemanticTag kind="team" value={team.team} active={isSelected}>
                    {team.team}
                  </SemanticTag>
                  <SemanticTag kind="issueType" value={team.majorIssueType}>
                    {team.majorIssueType}
                  </SemanticTag>
                </div>
                <p className="mt-2 text-xs leading-5 text-cyan-100">{team.suggestedAction}</p>
              </button>
            );
          })}
        </div>
      ) : (
        <EmptyState message="当前团队筛选下暂无相关工单。" />
      )}
    </SectionCard>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <span className="rounded-md border border-slate-700/70 bg-slate-950/35 px-2 py-2">
      <span className="block text-slate-500">{label}</span>
      <strong className="mt-1 block text-lg text-white">{value.toLocaleString("zh-CN")}</strong>
    </span>
  );
}
