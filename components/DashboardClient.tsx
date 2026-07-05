"use client";

import { CommandHubOverview } from "@/components/command-hub/CommandHubOverview";
import type { DashboardViewData } from "@/types/dashboard";

type DashboardClientProps = {
  dashboardData: DashboardViewData;
};

export function DashboardClient({ dashboardData }: DashboardClientProps) {
  return <CommandHubOverview dashboardData={dashboardData} />;
}
