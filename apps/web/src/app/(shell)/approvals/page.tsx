import { PageHeader } from "@/components/dashboard/page-header";
import { Badge, PriorityChip } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PanelHeader } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";

const queue = [
  {
    id: "ap-1",
    gate: "G2",
    title: "Architecture Design – Customer Portal",
    project: "Customer Portal Revamp",
    requester: "Architect Agent",
    digest: "sha256:9f2c41d8e7a0b6c39f2c41d8e7a0a41b",
    changes: "+3 components, 2 ADRs revised, 1 contract added",
    age: "18m",
    priority: "High" as const,
  },
  {
    id: "ap-2",
    gate: "G4",
    title: "Production Deployment – LOP v1.6",
    project: "Loan Origination Platform",
    requester: "DevOps Agent",
    digest: "sha256:7bd0e2a91c4f8d3e7bd0e2a91c4fc92e",
    changes: "Artifact unchanged since G3 · 0 new findings",
    age: "1h",
    priority: "High" as const,
  },
  {
    id: "ap-3",
    gate: "G3",
    title: "Staging Release – Claims Automation",
    project: "Claims Automation",
    requester: "QA Agent",
    digest: "sha256:31ae77b0d9f2c6a831ae77b0d9f28d07",
    changes: "96.8% pass · 2 medium findings accepted with rationale",
    age: "3h",
    priority: "Medium" as const,
  },
];

export default function ApprovalsPage() {
  return (
    <>
      <PageHeader
        title="Approvals"
        subtitle="Gate decisions bound to an exact artifact digest. Any change after approval invalidates it."
        actions={
          <>
            <Button size="md">
              <Icon name="search" className="h-3.5 w-3.5" />
              Filter
            </Button>
            <Button size="md">
              <Icon name="shield-check" className="h-3.5 w-3.5" />
              My approvals
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-3 xl:grid-cols-12">
        <section className="nf-card xl:col-span-8">
          <PanelHeader
            icon="shield-check"
            title="Pending decisions (3)"
            subtitle="Sorted by risk and age · SLA 24h for High"
          />

          <div className="space-y-2.5 border-t border-line p-4">
            {queue.map((item) => (
              <article
                key={item.id}
                className="rounded-xl border border-line bg-elevated/30 p-4 transition-colors hover:border-line-strong"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded border border-brand/30 bg-brand-soft px-1.5 py-0.5 font-mono text-[10px] font-medium text-brand-strong">
                        {item.gate}
                      </span>
                      <p className="text-[13px] font-medium text-ink">{item.title}</p>
                      <PriorityChip priority={item.priority} />
                    </div>
                    <p className="mt-1 text-[11.5px] text-muted">
                      {item.project} · requested by {item.requester} · {item.age} ago
                    </p>
                  </div>
                  <Badge tone="warn">Awaiting you</Badge>
                </div>

                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  <div className="rounded-lg border border-line bg-surface/60 px-3 py-2">
                    <p className="nf-eyebrow">Artifact digest</p>
                    <p className="mt-1 truncate font-mono text-[10.5px] text-muted">
                      {item.digest}
                    </p>
                  </div>
                  <div className="rounded-lg border border-line bg-surface/60 px-3 py-2">
                    <p className="nf-eyebrow">What changed</p>
                    <p className="mt-1 truncate text-[11px] text-muted">{item.changes}</p>
                  </div>
                </div>

                <div className="mt-3 flex items-center gap-2">
                  <Button variant="primary" size="md">
                    Approve {item.gate}
                  </Button>
                  <Button size="md">Request changes</Button>
                  <Button variant="ghost" size="md">
                    View evidence
                  </Button>
                </div>
              </article>
            ))}
          </div>
        </section>

        <aside className="space-y-3 xl:col-span-4">
          <div className="nf-card p-5">
            <h2 className="text-[13px] font-semibold text-ink">Gate policy</h2>
            <div className="mt-3 space-y-2.5">
              {[
                ["G1", "Business owner", "Requirements baseline"],
                ["G2", "Solution architect", "Architecture + UX spec"],
                ["G3", "QA + product owner", "Staging and UAT"],
                ["G4", "Release manager", "Production authorisation"],
              ].map(([gate, owner, scope]) => (
                <div key={gate} className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-5 w-6 shrink-0 items-center justify-center rounded border border-line bg-elevated font-mono text-[9.5px] text-brand">
                    {gate}
                  </span>
                  <div>
                    <p className="text-[11.5px] font-medium text-ink">{owner}</p>
                    <p className="text-[10.5px] text-subtle">{scope}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="nf-card p-5">
            <h2 className="text-[13px] font-semibold text-ink">SLA health</h2>
            <p className="mt-2 text-[11.5px] leading-relaxed text-muted">
              2 of 3 decisions are inside SLA. One G3 has been waiting 3h against a 24h target.
            </p>
            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-elevated">
              <div className="h-full w-[82%] rounded-full bg-success" />
            </div>
            <p className="mt-1.5 font-mono text-[10px] text-subtle">82% within SLA · 30 days</p>
          </div>
        </aside>
      </div>
    </>
  );
}
