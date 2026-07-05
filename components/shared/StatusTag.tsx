import type { SourceType } from "@/types/dashboard";
import type { IssueStatus } from "@/types/issue";
import { DataSourceBadge } from "@/components/DataSourceBadge";
import { SemanticTag } from "@/components/shared/SemanticTag";

type StatusTagProps = {
  status: IssueStatus;
  sourceType?: SourceType;
};

export function StatusTag({ status, sourceType = "mock" }: StatusTagProps) {
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <SemanticTag kind="status" value={status} />
      <DataSourceBadge sourceType={sourceType} className="text-[10px]" />
    </span>
  );
}
