import Link from "next/link";
import { environments } from "@/lib/data";
import { EnvPill } from "@/components/ui/badge";
import { PanelHeader } from "@/components/ui/card";

export function DeploymentHealth() {
  return (
    <section className="nf-card flex h-full flex-col">
      <PanelHeader
        icon="rocket"
        title="Deployment Health"
        action={
          <Link href="/deployments" className="nf-link">
            View all →
          </Link>
        }
      />

      <div className="flex-1 space-y-2 px-4 pb-4">
        {environments.map((env) => (
          <div
            key={env.id}
            className="flex items-center gap-2 rounded-lg border border-line bg-elevated/30 px-3 py-2.5"
          >
            <span
              className={
                env.status === "healthy"
                  ? "h-1.5 w-1.5 shrink-0 rounded-full bg-success"
                  : "h-1.5 w-1.5 shrink-0 rounded-full bg-warn"
              }
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[12px] font-medium text-ink">{env.name}</p>
              <p className="font-mono text-[10px] text-subtle">{env.version}</p>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-1">
              <EnvPill status={env.status} />
              <span className="font-mono text-[10px] text-subtle tnum">
                {env.uptime} uptime
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-auto space-y-2 px-4 pb-3">
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-lg border border-line bg-elevated/30 px-3 py-2">
            <p className="text-[10px] text-subtle">Change failure rate</p>
            <p className="mt-0.5 text-[13px] font-semibold text-ink tnum">1.2%</p>
          </div>
          <div className="rounded-lg border border-line bg-elevated/30 px-3 py-2">
            <p className="text-[10px] text-subtle">Mean time to recover</p>
            <p className="mt-0.5 text-[13px] font-semibold text-ink tnum">8m</p>
          </div>
        </div>
      </div>

      <div className="border-t border-line px-4 py-2.5">
        <p className="flex items-center gap-1.5 text-[11px] text-muted">
          <span className="h-1 w-1 rounded-full bg-success" />
          All environments within SLO · last check 12s ago
        </p>
      </div>
    </section>
  );
}
