import type { ReactNode } from "react";
import type { SourceType } from "@/types/dashboard";
import { DataSourceBadge } from "@/components/DataSourceBadge";

type PanelTitleProps = {
  title: string;
  subtitle?: string;
  sourceType?: SourceType;
  action?: ReactNode;
};

export function PanelTitle({ title, subtitle, sourceType, action }: PanelTitleProps) {
  return (
    <div className="ops-section-header mb-5 flex flex-col gap-3 pl-5 lg:flex-row lg:items-start lg:justify-between">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="ops-section-title text-lg font-semibold">{title}</h2>
          {sourceType ? <DataSourceBadge sourceType={sourceType} /> : null}
        </div>
        {subtitle ? <p className="ops-section-subtitle mt-1 text-xs leading-5">{subtitle}</p> : null}
      </div>
      {action}
    </div>
  );
}
