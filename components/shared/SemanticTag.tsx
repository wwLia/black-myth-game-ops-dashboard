import type { MouseEvent, ReactNode } from "react";
import type { SourceType } from "@/types/dashboard";
import type { IssueStatus, IssueType, RiskTag, TeamOwner } from "@/types/issue";
import {
  getActionTone,
  getCategoryTone,
  getDataSourceTone,
  getEvidenceTone,
  getImpactTone,
  getIssueTypeTone,
  getPriorityTone,
  getRiskTone,
  getSemanticToneClassName,
  getSentimentTone,
  getStatusTone,
  getTeamTone,
  type SemanticTone,
} from "@/lib/mappings/tones";
import { cn } from "@/lib/utils";

type SemanticTagKind =
  | "issueType"
  | "risk"
  | "priority"
  | "impact"
  | "evidence"
  | "team"
  | "action"
  | "status"
  | "sentiment"
  | "source"
  | "category";

type SemanticTagProps = {
  kind: SemanticTagKind;
  value: string;
  children?: ReactNode;
  active?: boolean;
  className?: string;
  onClick?: () => void;
  title?: string;
};

export function SemanticTag({ kind, value, children, active = false, className, onClick, title }: SemanticTagProps) {
  const content = children ?? value;
  const tagClassName = cn(
    "ops-badge inline-flex items-center whitespace-nowrap rounded border px-2 py-1 text-[11px] font-medium leading-none",
    getSemanticToneClassName(getTone(kind, value)),
    onClick && "ops-tag-interactive",
    active && "ops-tag-selected",
    className,
  );

  if (onClick) {
    const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
      event.stopPropagation();
      onClick();
    };

    return (
      <button type="button" title={title} onClick={handleClick} className={tagClassName}>
        {content}
      </button>
    );
  }

  return (
    <span title={title} className={tagClassName}>
      {content}
    </span>
  );
}

function getTone(kind: SemanticTagKind, value: string): SemanticTone {
  if (kind === "issueType") {
    return getIssueTypeTone(value as IssueType);
  }

  if (kind === "risk") {
    return getRiskTone(value as RiskTag);
  }

  if (kind === "priority") {
    return getPriorityTone(value);
  }

  if (kind === "impact") {
    return getImpactTone(value);
  }

  if (kind === "evidence") {
    return getEvidenceTone(value);
  }

  if (kind === "team") {
    return getTeamTone(value as TeamOwner);
  }

  if (kind === "action") {
    return getActionTone(value);
  }

  if (kind === "status") {
    return getStatusTone(value as IssueStatus);
  }

  if (kind === "sentiment") {
    return getSentimentTone(value);
  }

  if (kind === "source") {
    return getDataSourceTone(value as SourceType);
  }

  return getCategoryTone(value);
}
