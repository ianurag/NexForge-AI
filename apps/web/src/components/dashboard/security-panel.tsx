import { securityFindings } from "@/lib/data";
import { cn } from "@/lib/utils";
import { Donut } from "@/components/ui/donut";
import { Icon } from "@/components/ui/icon";

const dotTone: Record<string, string> = {
  danger: "bg-danger",
  warn: "bg-warn",
  info: "bg-info",
  success: "bg-success",
};

export function SecurityPanel() {
  const critical = securityFindings.find((f) => f.severity === "Critical")?.count ?? 0;
  const open = securityFindings.reduce((sum, f) => sum + f.count, 0);

  return (
    <section className="nf-card flex h-full flex-col p-4">
      <p className="text-[11.5px] font-medium text-muted">Security Scan</p>

      <div className="flex items-center gap-3 pt-2">
        <Donut
          value={100}
          size={72}
          thickness={7}
          tone={critical > 0 ? "danger" : "success"}
          trackOpacity={0.16}
          label={`${critical} critical vulnerabilities`}
        >
          <span
            className={cn(
              "text-[20px] font-semibold leading-none tnum",
              critical > 0 ? "text-danger" : "text-success",
            )}
          >
            {critical}
          </span>
          <span className="text-[8px] uppercase tracking-[0.04em] text-subtle">critical</span>
        </Donut>

        <ul className="flex-1 space-y-1">
          {securityFindings.map((f) => (
            <li key={f.severity} className="flex items-center gap-1.5">
              <span className={cn("h-1.5 w-1.5 rounded-full", dotTone[f.tone])} />
              <span className="flex-1 text-[10.5px] text-muted">{f.severity}</span>
              <span className="font-mono text-[10.5px] font-medium text-ink tnum">{f.count}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-auto border-t border-line pt-2">
        <p
          className={cn(
            "flex items-center gap-1.5 text-[10.5px]",
            critical > 0 ? "text-danger" : "text-success",
          )}
        >
          <Icon name="check-circle" className="h-3 w-3" />
          {critical > 0 ? `${critical} critical findings require action` : "No critical vulnerabilities"}
        </p>
        <p className="mt-0.5 pl-4 text-[10px] text-subtle">{open} open findings total</p>
      </div>
    </section>
  );
}
