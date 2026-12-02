import { agentEvents } from "@/lib/data";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { Badge } from "@/components/ui/badge";
import { PanelHeader } from "@/components/ui/card";

export function AgentTimeline() {
  return (
    <section className="nf-card flex h-full flex-col">
      <PanelHeader
        icon="activity"
        title="Agent Activity Timeline"
        action={
          <Badge tone="success" dot>
            Live
          </Badge>
        }
      />

      <div className="flex-1 px-4 pb-4 pt-1">
        {agentEvents.map((event, i) => {
          const isLast = i === agentEvents.length - 1;
          const running = event.status === "running";
          const queued = event.status === "queued";

          return (
            <div key={event.id} className="relative flex gap-2.5">
              <div className="w-[54px] shrink-0 pt-[3px] text-right font-mono text-[10px] text-subtle">
                {event.time}
              </div>

              <div className="relative flex w-5 shrink-0 flex-col items-center">
                <span
                  className={cn(
                    "z-10 flex h-5 w-5 items-center justify-center rounded-full border",
                    queued && "border-line bg-elevated text-subtle",
                    running && "border-brand/40 bg-brand-soft text-brand",
                    event.status === "done" && "border-success/30 bg-success-soft text-success",
                  )}
                >
                  <Icon name={event.icon} className="h-2.5 w-2.5" strokeWidth={2} />
                </span>
                {!isLast ? (
                  <span
                    className={cn(
                      "w-px flex-1",
                      event.status === "done" ? "bg-success/25" : "bg-line",
                    )}
                  />
                ) : null}
              </div>

              <div className={cn("min-w-0 flex-1", isLast ? "pb-0" : "pb-4")}>
                <div className="flex items-baseline justify-between gap-2">
                  <p
                    className={cn(
                      "truncate text-[12px] font-medium",
                      queued ? "text-subtle" : "text-ink",
                    )}
                  >
                    {event.agent}
                  </p>
                  <span
                    className={cn(
                      "shrink-0 font-mono text-[10px]",
                      running ? "text-brand" : queued ? "text-subtle" : "text-subtle/80",
                    )}
                  >
                    {running ? event.meta ?? "Running" : queued ? "Queued" : "Done"}
                  </span>
                </div>
                <p
                  className={cn(
                    "mt-0.5 text-[11.5px] leading-snug",
                    queued ? "text-subtle/80" : "text-muted",
                  )}
                >
                  {event.message}
                </p>
                {running ? (
                  <div className="mt-1.5 h-[3px] w-full overflow-hidden rounded-full bg-elevated">
                    <div className="h-full w-[68%] rounded-full bg-brand" />
                  </div>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
