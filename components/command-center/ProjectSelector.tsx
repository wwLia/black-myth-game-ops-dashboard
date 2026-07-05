"use client";

import type { GameProject, GameProjectId } from "@/types/project";
import { DataSourceBadge } from "@/components/DataSourceBadge";
import { SemanticTag } from "@/components/shared/SemanticTag";
import { cn } from "@/lib/utils";

type ProjectSelectorProps = {
  projects: GameProject[];
  activeProject: GameProject;
  onProjectChange: (projectId: GameProjectId) => void;
};

export function ProjectSelector({ projects, activeProject, onProjectChange }: ProjectSelectorProps) {
  return (
    <section className="ops-panel rounded-lg p-4">
      <div className="grid gap-4 xl:grid-cols-[minmax(260px,0.8fr)_1.2fr] xl:items-start">
        <div>
          <p className="ops-kicker text-xs uppercase">Game / Project Selector</p>
          <label className="mt-2 block text-xs text-slate-400" htmlFor="project-selector">
            当前项目
          </label>
          <select
            id="project-selector"
            value={activeProject.id}
            onChange={(event) => onProjectChange(event.target.value as GameProjectId)}
            className="ops-filter-select ops-focus-ring mt-2 h-10 w-full rounded-md border border-cyan-300/35 bg-slate-950/80 px-3 py-1 text-sm font-medium text-cyan-50 outline-none transition hover:border-cyan-300/60"
          >
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </select>
          <div className="mt-3 flex flex-wrap gap-2">
            <SemanticTag kind="category" value={activeProject.lifecycle === "launched" ? "已上线" : "预发行"}>
              {activeProject.lifecycle === "launched" ? "生命周期：已上线" : "生命周期：预发行"}
            </SemanticTag>
            <DataSourceBadge sourceType={activeProject.lifecycle === "launched" ? "real" : "mock"} />
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {projects.map((project) => {
            const active = project.id === activeProject.id;

            return (
              <button
                key={project.id}
                type="button"
                onClick={() => onProjectChange(project.id)}
                className={cn(
                  "ops-focus-ring rounded-lg border p-3 text-left transition",
                  active
                    ? "border-cyan-300/65 bg-cyan-300/10 shadow-[0_0_24px_rgba(34,211,238,0.14)]"
                    : "border-slate-700/70 bg-slate-950/30 hover:border-cyan-300/40",
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-white">{project.name}</h3>
                  <SemanticTag kind="source" value={project.lifecycle === "launched" ? "real" : "mock"}>
                    {project.lifecycle === "launched" ? "真实样本可用" : "Mock / 未来接入"}
                  </SemanticTag>
                </div>
                <p className="mt-2 line-clamp-2 text-xs leading-5 text-slate-400">{project.dataBoundaryNote}</p>
                {active ? (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {project.primaryKpis.slice(0, 3).map((kpi) => (
                      <SemanticTag key={kpi} kind="category" value={kpi}>
                        {kpi}
                      </SemanticTag>
                    ))}
                  </div>
                ) : (
                  <p className="mt-3 text-xs text-slate-500">点击切换后显示该项目 KPI 与工作流重点。</p>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
