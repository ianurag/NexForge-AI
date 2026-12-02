"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/dashboard/page-header";
import { PanelHeader } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { KpiStrip } from "./kpi-strip";
import { WorkflowTabs, type WorkflowTab } from "./tabs";
import { FilterSelect } from "./filter-select";
import { WorkflowsTable } from "./workflows-table";
import { TemplatesPanel } from "./templates-panel";
import { TemplatesTab } from "./templates-tab";
import { QuickActions } from "./quick-actions";
import { ExecutionChart } from "./execution-chart";
import {
  ExecutionsTable,
  RecentExecutions,
  executionStatusMeta,
} from "./executions-panel";
import { VersionsPanel } from "./versions-panel";
import { CompareDialog } from "./compare-dialog";
import { AnalyticsPanel } from "./analytics-panel";
import { SettingsPanel } from "./settings-panel";
import { WorkflowForm, type WorkflowDraft } from "./workflow-form";
import { Dialog } from "./dialog";
import { ToastViewport, type ToastMessage, type ToastTone } from "./toast";
import {
  initialExecutions,
  initialKpis,
  initialWorkflows,
  type Execution,
  type TrendRange,
  type Workflow,
  type WorkflowStatus,
} from "./data";

const statusOptions = [
  { value: "all", label: "All statuses" },
  { value: "running", label: "Running" },
  { value: "completed", label: "Completed" },
  { value: "draft", label: "Draft" },
  { value: "failed", label: "Failed" },
];

const executionStatusOptions = [
  { value: "all", label: "All outcomes" },
  { value: "running", label: "Running" },
  { value: "completed", label: "Completed" },
  { value: "failed", label: "Failed" },
];

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function WorkflowsView() {
  const [tab, setTab] = useState<WorkflowTab>("overview");
  const [workflows, setWorkflows] = useState<Workflow[]>(initialWorkflows);
  const [executions, setExecutions] = useState<Execution[]>(initialExecutions);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [view, setView] = useState<"list" | "grid">("list");
  const [range, setRange] = useState<TrendRange>("30d");

  const [execSearch, setExecSearch] = useState("");
  const [execStatus, setExecStatus] = useState("all");

  const [form, setForm] = useState<{
    open: boolean;
    mode: "create" | "edit";
    workflow?: Workflow | null;
    templateId?: string;
  }>({ open: false, mode: "create" });

  const [deleteTarget, setDeleteTarget] = useState<Workflow | null>(null);
  const [runDetails, setRunDetails] = useState<Execution | null>(null);
  const [compareOpen, setCompareOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const importRef = useRef<HTMLInputElement>(null);
  const toastId = useRef(0);
  const runId = useRef(4830);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const list = timers.current;
    return () => {
      list.forEach((timer) => window.clearTimeout(timer));
    };
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  const notify = useCallback((message: string, detail?: string, tone: ToastTone = "success") => {
    toastId.current += 1;
    setToast({ id: toastId.current, message, detail, tone });
  }, []);

  function openCreate(templateId?: string) {
    setForm({ open: true, mode: "create", templateId });
  }

  function openEdit(workflow: Workflow) {
    setForm({ open: true, mode: "edit", workflow });
  }

  function startRun(workflow: Workflow) {
    runId.current += 1;
    const id = `RUN-${runId.current}`;
    const execution: Execution = {
      id,
      workflow: workflow.name,
      status: "running",
      started: "Just now",
      duration: "—",
      cost: "$0.00",
    };

    setExecutions((prev) => [execution, ...prev]);
    setWorkflows((prev) =>
      prev.map((w) =>
        w.id === workflow.id
          ? { ...w, status: "running" as WorkflowStatus, lastRun: "Just now" }
          : w,
      ),
    );
    notify("Workflow started", `${id} · ${workflow.name}`);

    const timer = window.setTimeout(() => {
      setExecutions((prev) =>
        prev.map((e) =>
          e.id === id
            ? { ...e, status: "completed", duration: "1m 12s", cost: "$0.42" }
            : e,
        ),
      );
      setWorkflows((prev) =>
        prev.map((w) =>
          w.id === workflow.id
            ? {
                ...w,
                status: "completed" as WorkflowStatus,
                successRate: 100,
              }
            : w,
        ),
      );
    }, 7000);
    timers.current.push(timer);
  }

  function duplicate(workflow: Workflow) {
    const copy: Workflow = {
      ...workflow,
      id: `wf-${Date.now()}`,
      name: `${workflow.name} (copy)`,
      status: "draft",
      version: "v0.1.0",
      lastRun: "—",
      successRate: null,
    };
    setWorkflows((prev) => [copy, ...prev]);
    notify("Workflow duplicated", `“${copy.name}” is a draft.`);
  }

  function exportWorkflow(workflow: Workflow) {
    const blob = new Blob([JSON.stringify(workflow, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${slugify(workflow.name)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    notify("Workflow exported", `${slugify(workflow.name)}.json`);
  }

  function confirmDelete() {
    if (!deleteTarget) return;
    setWorkflows((prev) => prev.filter((w) => w.id !== deleteTarget.id));
    notify("Workflow deleted", `“${deleteTarget.name}” was removed.`, "danger");
    setDeleteTarget(null);
  }

  function submitForm(draft: WorkflowDraft) {
    if (form.mode === "edit" && form.workflow) {
      setWorkflows((prev) =>
        prev.map((w) =>
          w.id === form.workflow!.id
            ? { ...w, name: draft.name, description: draft.description }
            : w,
        ),
      );
      notify("Changes saved", `“${draft.name}” updated.`);
    } else {
      const created: Workflow = {
        id: `wf-${Date.now()}`,
        name: draft.name,
        description: draft.description || "Custom workflow",
        type: "Custom",
        version: "v0.1.0",
        lastRun: "—",
        status: "draft",
        successRate: null,
        icon: draft.icon || "workflow",
      };
      setWorkflows((prev) => [created, ...prev]);
      notify("Workflow created", `“${created.name}” saved as a draft.`);
    }
    setForm({ open: false, mode: "create" });
  }

  function importFile(file: File) {
    file
      .text()
      .then((text) => {
        let parsed: Partial<Workflow> = {};
        try {
          parsed = JSON.parse(text) as Partial<Workflow>;
        } catch {
          notify("Import failed", "That file is not valid workflow JSON.", "danger");
          return;
        }
        const name = parsed.name?.trim() || file.name.replace(/\.json$/i, "");
        const imported: Workflow = {
          id: `wf-${Date.now()}`,
          name,
          description: parsed.description || "Imported workflow",
          type: parsed.type || "Custom",
          version: parsed.version || "v0.1.0",
          lastRun: "—",
          status: "draft",
          successRate: null,
          icon: "workflow",
        };
        setWorkflows((prev) => [imported, ...prev]);
        notify("Workflow imported", `“${name}” added as a draft.`);
      })
      .catch(() => notify("Import failed", "The file could not be read.", "danger"));
  }

  function rerun(execution: Execution) {
    const workflow =
      workflows.find((w) => w.name === execution.workflow) ?? workflows[0];
    startRun(workflow);
    setRunDetails(null);
  }

  const filtered = workflows.filter((workflow) => {
    const matchesStatus = status === "all" || workflow.status === status;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      q.length === 0 ||
      workflow.name.toLowerCase().includes(q) ||
      workflow.description.toLowerCase().includes(q) ||
      workflow.type.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const filteredExecutions = executions.filter((execution) => {
    const matchesStatus = execStatus === "all" || execution.status === execStatus;
    const q = execSearch.trim().toLowerCase();
    const matchesSearch =
      q.length === 0 ||
      execution.workflow.toLowerCase().includes(q) ||
      execution.id.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const quickActions = [
    {
      id: "new",
      label: "New workflow",
      description: "Start from a template",
      icon: "plus",
      tone: "brand" as const,
      onClick: () => openCreate(),
    },
    {
      id: "brd",
      label: "Create from BRD",
      description: "Generate from requirements",
      icon: "file-text",
      tone: "accent" as const,
      onClick: () => openCreate("tpl-sdlc"),
    },
    {
      id: "import",
      label: "Import workflow JSON",
      description: "Bring an existing pipeline",
      icon: "upload",
      tone: "success" as const,
      onClick: () => importRef.current?.click(),
    },
    {
      id: "defaults",
      label: "Configure defaults",
      description: "Budget, retries, approvals",
      icon: "settings",
      tone: "neutral" as const,
      onClick: () => setTab("settings"),
    },
  ];

  const runningCount = workflows.filter((w) => w.status === "running").length;
  const draftCount = workflows.filter((w) => w.status === "draft").length;

  const liveKpis = initialKpis.map((kpi) => {
    if (kpi.id === "total") return { ...kpi, value: String(workflows.length) };
    if (kpi.id === "running") return { ...kpi, value: String(runningCount) };
    if (kpi.id === "drafts") return { ...kpi, value: String(draftCount) };
    return kpi;
  });

  function renderOverview() {
    return (
      <div className="grid gap-3 xl:grid-cols-12">
        <section className="nf-card xl:col-span-8">
          <PanelHeader
            icon="workflow"
            title="All Workflows"
            subtitle={`${workflows.length} workflows · ${runningCount} running · ${draftCount} drafts`}
            action={
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setTab("all")}
                  className="text-[11.5px] font-medium text-brand transition-colors hover:text-brand-strong"
                >
                  View all
                </button>
              </div>
            }
          />

          <WorkflowToolbar
            search={search}
            onSearch={setSearch}
            status={status}
            onStatus={setStatus}
            view={view}
            onView={setView}
            placeholder="Search workflows…"
          />

          <WorkflowsTable
            workflows={filtered.slice(0, 10)}
            view={view}
            compact
            onRun={startRun}
            onEdit={openEdit}
            onDuplicate={duplicate}
            onExport={exportWorkflow}
            onDelete={setDeleteTarget}
          />

          <div className="flex items-center justify-between gap-2 rounded-b-xl2 border-t border-line px-5 py-2.5 text-[10.5px] text-subtle">
            <span>
              Showing {Math.min(filtered.length, 10)} of {workflows.length} workflows
            </span>
            <button
              type="button"
              onClick={() => setTab("all")}
              className="inline-flex items-center gap-1 font-medium text-brand transition-colors hover:text-brand-strong"
            >
              Open workflow library
              <Icon name="arrow-right" className="h-3 w-3" />
            </button>
          </div>
        </section>

        <div className="flex flex-col gap-3 xl:col-span-4">
          <TemplatesPanel
            onSelect={(template) => openCreate(template.id)}
            onViewAll={() => setTab("templates")}
          />
          <QuickActions actions={quickActions} />
        </div>

        <section className="nf-card xl:col-span-8">
          <PanelHeader
            icon="bar-chart"
            title="Execution Trend"
            subtitle="Runs by outcome across the selected window"
          />
          <ExecutionChart range={range} onRangeChange={setRange} />
        </section>

        <div className="xl:col-span-4">
          <RecentExecutions
            executions={executions}
            onViewAll={() => setTab("executions")}
            onOpen={setRunDetails}
          />
        </div>
      </div>
    );
  }

  function renderAll() {
    return (
      <section className="nf-card">
        <PanelHeader
          icon="workflow"
          title="All Workflows"
          subtitle={`${workflows.length} workflows · ${runningCount} running · ${draftCount} drafts`}
          action={
            <Button size="sm" onClick={() => setTab("templates")}>
              <Icon name="layers" className="h-3.5 w-3.5" />
              Browse templates
            </Button>
          }
        />
        <WorkflowToolbar
          search={search}
          onSearch={setSearch}
          status={status}
          onStatus={setStatus}
          view={view}
          onView={setView}
          placeholder="Search by name, type or description…"
        />
        <WorkflowsTable
          workflows={filtered}
          view={view}
          onRun={startRun}
          onEdit={openEdit}
          onDuplicate={duplicate}
          onExport={exportWorkflow}
          onDelete={setDeleteTarget}
        />
        <div className="flex items-center justify-between gap-2 rounded-b-xl2 border-t border-line px-5 py-2.5 text-[10.5px] text-subtle">
          <span>
            Showing {filtered.length} of {workflows.length} workflows
          </span>
          <span className="hidden sm:block">
            Workflows are versioned on publish · changes require a gate review
          </span>
        </div>
      </section>
    );
  }

  function renderExecutions() {
    return (
      <section className="nf-card">
        <PanelHeader
          icon="play"
          title="Executions"
          subtitle={`${executions.length} runs · ${executions.filter((e) => e.status === "running").length} live`}
          action={
            <Badge tone="success" dot>
              Streaming
            </Badge>
          }
        />

        <div className="flex flex-wrap items-center gap-2 px-5 pb-3">
          <div className="relative min-w-[200px] flex-1">
            <Icon
              name="search"
              className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-subtle"
            />
            <input
              value={execSearch}
              onChange={(e) => setExecSearch(e.target.value)}
              placeholder="Search by run ID or workflow…"
              aria-label="Search executions"
              className="h-8 w-full rounded-lg border border-line bg-elevated/60 pl-8 pr-3 text-[11.5px] text-ink outline-none transition-colors placeholder:text-subtle focus:border-brand/60"
            />
          </div>
          <FilterSelect
            value={execStatus}
            onChange={setExecStatus}
            options={executionStatusOptions}
            ariaLabel="Filter executions by outcome"
            className="w-[150px]"
          />
        </div>

        <ExecutionsTable
          executions={filteredExecutions}
          onOpen={setRunDetails}
          onRerun={rerun}
        />
      </section>
    );
  }

  function renderContent() {
    switch (tab) {
      case "overview":
        return renderOverview();
      case "all":
        return renderAll();
      case "templates":
        return <TemplatesTab onSelect={(template) => openCreate(template.id)} />;
      case "executions":
        return renderExecutions();
      case "versions":
        return <VersionsPanel onCompare={() => setCompareOpen(true)} />;
      case "analytics":
        return <AnalyticsPanel workflows={workflows} />;
      case "settings":
        return (
          <SettingsPanel
            onSave={() => notify("Settings saved", "Defaults apply to new executions.")}
          />
        );
      default:
        return renderOverview();
    }
  }

  const runMeta = runDetails ? executionStatusMeta[runDetails.status] : null;

  return (
    <>
      <PageHeader
        title="Workflow Dashboard"
        subtitle="Design, orchestrate and govern autonomous SDLC pipelines — from template to production."
        actions={
          <>
            <Button size="md" onClick={() => importRef.current?.click()}>
              <Icon name="upload" className="h-3.5 w-3.5" />
              Import
            </Button>
            <Button variant="primary" size="md" onClick={() => openCreate()}>
              <Icon name="plus" className="h-3.5 w-3.5" />
              New Workflow
            </Button>
          </>
        }
      />

      <div className="space-y-3">
        <KpiStrip kpis={liveKpis} />
        <WorkflowTabs active={tab} onChange={setTab} />
        <div className="pt-1">{renderContent()}</div>
      </div>

      <input
        ref={importRef}
        type="file"
        accept="application/json,.json"
        className="sr-only"
        aria-label="Import workflow JSON"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) importFile(file);
          e.target.value = "";
        }}
      />

      <WorkflowForm
        open={form.open}
        mode={form.mode}
        workflow={form.workflow}
        templateId={form.templateId}
        onClose={() => setForm({ open: false, mode: "create" })}
        onSubmit={submitForm}
      />

      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete workflow?"
        subtitle="This removes the workflow and its schedule. Execution history is retained for audit."
        width={440}
        footer={
          <>
            <Button size="md" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button variant="danger" size="md" onClick={confirmDelete}>
              <Icon name="trash" className="h-3.5 w-3.5" />
              Delete workflow
            </Button>
          </>
        }
      >
        <p className="text-[12px] leading-relaxed text-muted">
          You are about to delete{" "}
          <span className="font-medium text-ink">“{deleteTarget?.name}”</span>. Running
          executions will be cancelled at the next checkpoint. This cannot be undone.
        </p>
      </Dialog>

      <Dialog
        open={Boolean(runDetails)}
        onClose={() => setRunDetails(null)}
        title={runDetails ? runDetails.id : "Execution"}
        subtitle={runDetails?.workflow}
        width={560}
        footer={
          <>
            <Button size="md" onClick={() => setRunDetails(null)}>
              Close
            </Button>
            <Button
              variant="primary"
              size="md"
              onClick={() => runDetails && rerun(runDetails)}
            >
              <Icon name="refresh" className="h-3.5 w-3.5" />
              Re-run workflow
            </Button>
          </>
        }
      >
        {runDetails && runMeta ? (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {[
                ["Status", runMeta.label],
                ["Started", runDetails.started],
                ["Duration", runDetails.duration],
                ["Cost", runDetails.cost],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="rounded-lg border border-line bg-elevated/40 px-2.5 py-2"
                >
                  <p className="text-[9.5px] uppercase tracking-wide text-subtle">
                    {label}
                  </p>
                  <p
                    className={cn(
                      "mt-0.5 truncate text-[11.5px] font-medium text-ink tnum",
                      label === "Status" && runMeta.className,
                    )}
                  >
                    {value}
                  </p>
                </div>
              ))}
            </div>

            <div className="rounded-lg border border-line">
              {[
                { label: "Intake & requirement mapping", icon: "file-text" },
                { label: "Architecture & planning", icon: "layers" },
                { label: "Build & integration", icon: "hammer" },
                { label: "Test & quality gates", icon: "flask" },
                { label: "Deploy & verify", icon: "rocket" },
              ].map((step, index) => {
                const failed = runDetails.status === "failed" && index === 2;
                const done =
                  runDetails.status === "completed" ||
                  (runDetails.status === "running" && index < 2);
                const running = runDetails.status === "running" && index === 2;
                return (
                  <div
                    key={step.label}
                    className="flex items-center gap-2.5 border-b border-line px-3 py-2 last:border-b-0"
                  >
                    <span
                      className={cn(
                        "flex h-5 w-5 items-center justify-center rounded-full border",
                        failed
                          ? "border-danger/30 bg-danger-soft text-danger"
                          : done
                            ? "border-success/30 bg-success-soft text-success"
                            : running
                              ? "border-brand/40 bg-brand-soft text-brand"
                              : "border-line bg-elevated text-subtle",
                      )}
                    >
                      <Icon
                        name={
                          failed
                            ? "x"
                            : done
                              ? "check"
                              : running
                                ? "loader"
                                : step.icon
                        }
                        className={cn("h-3 w-3", running && "animate-spin")}
                      />
                    </span>
                    <p className="flex-1 text-[11.5px] text-muted">{step.label}</p>
                    <span className="font-mono text-[9.5px] text-subtle">
                      {failed
                        ? "failed"
                        : done
                          ? "passed"
                          : running
                            ? "running"
                            : "queued"}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        ) : null}
      </Dialog>

      <CompareDialog open={compareOpen} onClose={() => setCompareOpen(false)} />

      <ToastViewport toast={toast} onDismiss={dismissToast} />
    </>
  );
}

function WorkflowToolbar({
  search,
  onSearch,
  status,
  onStatus,
  view,
  onView,
  placeholder,
}: {
  search: string;
  onSearch: (value: string) => void;
  status: string;
  onStatus: (value: string) => void;
  view: "list" | "grid";
  onView: (view: "list" | "grid") => void;
  placeholder: string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2 px-5 pb-3">
      <div className="relative min-w-[180px] flex-1">
        <Icon
          name="search"
          className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-subtle"
        />
        <input
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          placeholder={placeholder}
          aria-label="Search workflows"
          className="h-8 w-full rounded-lg border border-line bg-elevated/60 pl-8 pr-8 text-[11.5px] text-ink outline-none transition-colors placeholder:text-subtle focus:border-brand/60"
        />
        {search ? (
          <button
            type="button"
            onClick={() => onSearch("")}
            aria-label="Clear search"
            className="absolute right-1.5 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded text-subtle hover:bg-overlay hover:text-ink"
          >
            <Icon name="x" className="h-3 w-3" />
          </button>
        ) : null}
      </div>

      <FilterSelect
        value={status}
        onChange={onStatus}
        options={statusOptions}
        ariaLabel="Filter workflows by status"
        className="w-[134px]"
      />

      <div className="flex items-center rounded-lg border border-line bg-elevated/50 p-0.5">
        {(
          [
            { id: "list" as const, icon: "list" },
            { id: "grid" as const, icon: "grid" },
          ] as const
        ).map((option) => (
          <button
            key={option.id}
            type="button"
            onClick={() => onView(option.id)}
            aria-label={`${option.id} view`}
            aria-pressed={view === option.id}
            className={cn(
              "flex h-6 w-6 items-center justify-center rounded-[6px] transition-colors",
              view === option.id
                ? "bg-overlay text-ink shadow-sm"
                : "text-subtle hover:text-ink",
            )}
          >
            <Icon name={option.icon} className="h-3.5 w-3.5" />
          </button>
        ))}
      </div>
    </div>
  );
}
