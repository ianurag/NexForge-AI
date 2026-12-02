import { Icon } from "@/components/ui/icon";
import { PanelHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { workflowVersions } from "./data";

export function VersionsPanel({ onCompare }: { onCompare?: () => void }) {
  return (
    <section className="nf-card">
      <PanelHeader
        icon="git-branch"
        title="Version History"
        subtitle="Published revisions across your workflow library"
        action={
          <button
            type="button"
            onClick={onCompare}
            className="inline-flex h-7 items-center gap-1.5 rounded-lg border border-line bg-elevated/60 px-2.5 text-[11px] font-medium text-muted transition-colors hover:text-ink"
          >
            <Icon name="git-pr" className="h-3.5 w-3.5" />
            Compare
          </button>
        }
      />

      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] border-collapse text-left">
          <thead>
            <tr className="border-y border-line text-[10.5px] font-medium text-subtle">
              <th className="px-5 py-2">Version</th>
              <th className="px-3 py-2">Workflow</th>
              <th className="px-3 py-2">Published</th>
              <th className="px-3 py-2">Author</th>
              <th className="px-3 py-2">Release notes</th>
              <th className="px-5 py-2 text-right">State</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {workflowVersions.map((version) => (
              <tr
                key={version.id}
                className="group transition-colors hover:bg-elevated/25"
              >
                <td className="whitespace-nowrap px-5 py-2.5">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-ink">
                    <Icon name="git-branch" className="h-3 w-3 text-subtle" />
                    {version.version}
                  </span>
                </td>
                <td className="px-3 py-2.5 text-[11.5px] text-muted">
                  <span className="line-clamp-1">{version.workflow}</span>
                </td>
                <td className="whitespace-nowrap px-3 py-2.5 text-[11px] text-muted">
                  {version.published}
                </td>
                <td className="whitespace-nowrap px-3 py-2.5 text-[11px] text-muted">
                  {version.author}
                </td>
                <td className="max-w-[280px] px-3 py-2.5">
                  <p className="truncate text-[11px] text-subtle">{version.notes}</p>
                </td>
                <td className="whitespace-nowrap px-5 py-2.5 text-right">
                  {version.current ? (
                    <Badge tone="success" dot>
                      Current
                    </Badge>
                  ) : (
                    <span className="text-[10.5px] text-subtle">Superseded</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center gap-2 rounded-b-xl2 border-t border-line bg-elevated/20 px-5 py-2.5">
        <Icon name="info" className="h-3.5 w-3.5 shrink-0 text-subtle" />
        <p className="text-[10.5px] leading-snug text-subtle">
          Versions are immutable. Roll back by publishing an earlier revision as a new
          version — running executions are never interrupted.
        </p>
      </div>
    </section>
  );
}
