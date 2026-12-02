import { PageHeader } from "@/components/dashboard/page-header";
import { KpiStrip } from "@/components/dashboard/kpi-strip";
import { SdlcSpine } from "@/components/dashboard/sdlc-spine";
import { AgentTimeline } from "@/components/dashboard/agent-timeline";
import { ProjectsTable } from "@/components/dashboard/projects-table";
import { ApprovalsPanel } from "@/components/dashboard/approvals-panel";
import { DeploymentHealth } from "@/components/dashboard/deployment-health";
import { CostPanel } from "@/components/dashboard/cost-panel";
import { MetricDonut } from "@/components/dashboard/metric-donut";
import { SecurityPanel } from "@/components/dashboard/security-panel";
import { coverage, passRate } from "@/lib/data";

export default function CommandCenterPage() {
  return (
    <>
      <PageHeader
        title="Command Center"
        subtitle="Your autonomous SDLC for requirements-to-production, powered by multi-agent AI."
      />

      <div className="space-y-3">
        <KpiStrip />

        <div className="grid grid-cols-1 gap-3 xl:grid-cols-12">
          <div className="xl:col-span-9">
            <SdlcSpine />
          </div>
          <div className="xl:col-span-3">
            <AgentTimeline />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-12">
          <div className="md:col-span-2 xl:col-span-6">
            <ProjectsTable />
          </div>
          <div className="xl:col-span-3">
            <ApprovalsPanel />
          </div>
          <div className="xl:col-span-3">
            <DeploymentHealth />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-12">
          <div className="sm:col-span-2 xl:col-span-6">
            <CostPanel />
          </div>
          <div className="xl:col-span-2">
            <MetricDonut metric={coverage} tone="brand" />
          </div>
          <div className="xl:col-span-2">
            <MetricDonut metric={passRate} tone="success" />
          </div>
          <div className="xl:col-span-2">
            <SecurityPanel />
          </div>
        </div>
      </div>
    </>
  );
}
