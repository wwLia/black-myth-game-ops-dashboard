import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type BadgeProps = {
  children: ReactNode;
  className?: string;
  title?: string;
};

export function Badge({ children, className, title }: BadgeProps) {
  return (
    <span title={title} className={cn("ops-badge inline-flex items-center rounded border px-2 py-1 text-xs font-medium", className)}>
      {children}
    </span>
  );
}
