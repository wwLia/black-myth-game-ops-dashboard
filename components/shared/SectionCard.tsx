import type { ReactNode } from "react";
import type { SourceType } from "@/types/dashboard";
import { PanelTitle } from "@/components/shared/PanelTitle";
import { cn } from "@/lib/utils";

type SectionCardProps = {
  title: string;
  subtitle?: string;
  sourceType?: SourceType;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
};

export function SectionCard({ title, subtitle, sourceType, action, children, className }: SectionCardProps) {
  return (
    <section className={cn("ops-panel rounded-lg p-4", className)}>
      <PanelTitle title={title} subtitle={subtitle} sourceType={sourceType} action={action} />
      {children}
    </section>
  );
}
