import Link from "next/link";
import { PageHeader } from "@/components/dashboard/page-header";
import { ProjectsTable } from "@/components/dashboard/projects-table";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";

const stats = [
  { label: "Total projects", value: "24", hint: "6 in this workspace" },
  { label: "In flight", value: "8", hint: "2 awaiting approval" },
  { label: "Delivered", value: "11", hint: "this quarter" },
  { label: "Avg. lead time", value: "3.4d", hint: "approved → staging" },
];

export default function ProjectsPage() {
  return (
    <>
      <PageHeader
        title="Projects"
        subtitle="Every BRD-to-deployment project, its stage, its owner and what needs a decision."
        actions={
          <>
            <Button size="md">
              <Icon name="search" className="h-3.5 w-3.5" />
              Filter
            </Button>
            <Link href="/projects/new">
              <Button variant="primary" size="md">
                <Icon name="plus" className="h-3.5 w-3.5" />
                New Project
              </Button>
            </Link>
          </>
        }
      />

      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="nf-card p-4">
              <p className="text-[11.5px] font-medium text-muted">{s.label}</p>
              <p className="mt-1.5 text-[22px] font-semibold leading-none tracking-[-0.03em] text-ink tnum">
                {s.value}
              </p>
              <p className="mt-2 text-[10.5px] text-subtle">{s.hint}</p>
            </div>
          ))}
        </div>

        <ProjectsTable />
      </div>
    </>
  );
}
