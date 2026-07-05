"use client";

import type { RoleView } from "@/types/workflow";
import { SemanticTag } from "@/components/shared/SemanticTag";
import { roleWorkspaces } from "@/lib/mappings/roleWorkspace";
import { cn } from "@/lib/utils";

type RoleViewSwitcherProps = {
  activeRole: RoleView;
  onRoleChange: (role: RoleView) => void;
};

export function RoleViewSwitcher({ activeRole, onRoleChange }: RoleViewSwitcherProps) {
  const active = roleWorkspaces.find((item) => item.role === activeRole) ?? roleWorkspaces[0];

  return (
    <section className="ops-panel rounded-lg p-4">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="ops-section-title text-lg font-semibold">Role Workspace / 角色工作台</h2>
            <SemanticTag kind="source" value="derived">前端轻量切换 / 非权限系统</SemanticTag>
          </div>
          <p className="ops-section-subtitle mt-1 text-xs">{active.focus}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {roleWorkspaces.map((item) => (
            <button
              key={item.role}
              type="button"
              onClick={() => onRoleChange(item.role)}
              className={cn(
                "ops-focus-ring rounded border px-3 py-2 text-xs transition",
                activeRole === item.role
                  ? "border-cyan-300/60 bg-cyan-300/15 text-cyan-100"
                  : "border-slate-700 bg-slate-950/35 text-slate-300 hover:border-cyan-300/40",
              )}
            >
              {item.role}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
