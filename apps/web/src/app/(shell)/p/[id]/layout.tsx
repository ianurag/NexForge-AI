import Link from "next/link";
import { notFound } from "next/navigation";
import { projects } from "@/lib/data";
import { StatusPill } from "@/components/ui/badge";
import { Icon } from "@/components/ui/icon";
import { ProjectTabs } from "@/components/project/project-tabs";

function titleCase(slug: string) {
  return slug
    .split("-")
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .join(" ");
}

function unlockIndex(progress: number) {
  if (progress >= 100) return 9;
  if (progress >= 80) return 7;
  if (progress >= 60) return 6;
  if (progress >= 40) return 4;
  if (progress >= 20) return 2;
  return 1;
}

export default async function ProjectLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const project = projects.find((p) => p.slug === id);
  if (!project) notFound();

  return (
    <div>
      <nav className="mb-3 flex items-center gap-1.5 text-[11.5px] text-subtle" aria-label="Breadcrumb">
        <Link href="/projects" className="transition-colors hover:text-ink">
          Projects
        </Link>
        <Icon name="chevron-right" className="h-3 w-3" />
        <span className="text-muted">{project.name}</span>
      </nav>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-[21px] font-semibold tracking-[-0.025em] text-ink">
              {project.name}
            </h1>
            <StatusPill status={project.status} />
            <span className="rounded border border-line bg-elevated px-1.5 py-0.5 font-mono text-[10px] text-subtle">
              {project.meta}
            </span>
          </div>
          <p className="mt-1 text-[12.5px] text-muted">
            Owner {project.owner.name} · Updated {project.updated} ·{" "}
            <span className="font-mono text-[11.5px] text-subtle">PRJ-{project.id.toUpperCase()}</span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line bg-elevated px-3 text-[12px] font-medium text-muted transition-colors hover:text-ink">
            <Icon name="git-branch" className="h-3.5 w-3.5" />
            Repository
          </button>
          <button className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-brand px-3 text-[12px] font-medium text-white transition-colors hover:bg-brand-strong">
            <Icon name="play" className="h-3.5 w-3.5" />
            Resume Run
          </button>
        </div>
      </div>

      <div className="mt-4 border-b border-line">
        <ProjectTabs projectId={project.slug} unlockedThrough={unlockIndex(project.progress)} />
      </div>

      <div className="pt-5">{children}</div>
    </div>
  );
}
