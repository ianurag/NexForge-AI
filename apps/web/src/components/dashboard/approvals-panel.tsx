import Link from "next/link";
import { approvals } from "@/lib/data";
import { Button } from "@/components/ui/button";
import { PriorityChip } from "@/components/ui/badge";
import { PanelHeader } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";

export function ApprovalsPanel() {
  return (
    <section className="nf-card flex h-full flex-col">
      <PanelHeader
        icon="shield-check"
        title="Pending Approvals"
        subtitle={`${approvals.length * 4} awaiting decision`}
        action={
          <Link href="/approvals" className="nf-link">
            View All →
          </Link>
        }
      />

      <div className="flex-1 space-y-2 px-4 pb-4">
        {approvals.map((a) => (
          <article
            key={a.id}
            className="rounded-lg border border-line bg-elevated/40 p-3 transition-colors hover:border-line-strong"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate text-[12px] font-medium leading-snug text-ink">
                  {a.title}
                </p>
                <p className="mt-0.5 truncate text-[10.5px] text-subtle">{a.project}</p>
              </div>
              <PriorityChip priority={a.priority} />
            </div>

            <div className="mt-2 flex items-center gap-1.5 text-[10px] text-subtle">
              <Icon name="lock" className="h-2.5 w-2.5" />
              <span className="truncate font-mono">{a.digest}</span>
              <span className="ml-auto shrink-0">{a.age} ago</span>
            </div>

            <div className="mt-2.5 flex items-center gap-1.5">
              <Button variant="primary" size="sm" className="flex-1">
                Approve
              </Button>
              <Button variant="ghost" size="sm" className="flex-1 border border-line">
                Reject
              </Button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
