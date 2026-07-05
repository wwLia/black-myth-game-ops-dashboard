import { WorkflowPageClient } from "@/components/workflow/WorkflowPageClient";
import { loadWukongData } from "@/lib/data/loadWukongData";

type PageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

export default async function WorkflowPublishingPage({ searchParams }: PageProps) {
  const { dashboardData } = await loadWukongData();
  const params = normalizeSearchParams((await searchParams) ?? {});

  return (
    <main className="ops-dashboard-shell min-h-screen px-5 py-5 text-slate-100 lg:px-6">
      <WorkflowPageClient dashboardData={dashboardData} workflow="publishing" initialSearchParams={params} />
    </main>
  );
}

function normalizeSearchParams(params: Record<string, string | string[] | undefined>) {
  return {
    project: readParam(params.project),
    role: readParam(params.role),
    focus: readParam(params.focus),
    priority: readParam(params.priority),
    status: readParam(params.status),
    team: readParam(params.team),
    signal: readParam(params.signal),
    brief: readParam(params.brief),
  };
}

function readParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}
