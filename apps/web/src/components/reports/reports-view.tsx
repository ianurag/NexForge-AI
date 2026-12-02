"use client";

import { useCallback, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FilterSelect } from "@/components/workflows/filter-select";
import { Dialog } from "@/components/workflows/dialog";
import {
  ToastViewport,
  type ToastMessage,
  type ToastTone,
} from "@/components/workflows/toast";
import { ReportKpiStrip } from "./kpi-strip";
import { RecentReleases } from "./recent-releases";
import {
  CostBars,
  QuickReports,
  SdlcDonut,
  VelocityChart,
} from "./charts";
import {
  AgentsPanel,
  CostPanel,
  DeliveryPanel,
  QualityPanel,
  ReleasesPanel,
  RequirementsPanel,
} from "./panels";
import {
  costByPhase,
  environments,
  exportFormats,
  kpis,
  projects,
  quickReports,
  recentReleases,
  releases,
  reportTabs,
  scheduleOptions,
  sdlcProgress,
  timeRanges,
  velocity,
  type Release,
  type ReportTab,
} from "./data";

type Filters = {
  range: string;
  project: string;
  release: string;
  environment: string;
};

const defaultFilters: Filters = {
  range: "30",
  project: "customer-portal",
  release: "all",
  environment: "all",
};

export function ReportsView() {
  const [tab, setTab] = useState<ReportTab>("overview");
  const [filters, setFilters] = useState<Filters>(defaultFilters);
  const [releaseRows, setReleaseRows] = useState(recentReleases);

  const [createOpen, setCreateOpen] = useState(false);
  const [createName, setCreateName] = useState("");
  const [createType, setCreateType] = useState("release-summary");

  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [schedule, setSchedule] = useState("weekly");
  const [scheduleRecipients, setScheduleRecipients] = useState(
    "platform-approvers@northwind.io",
  );

  const [exportOpen, setExportOpen] = useState(false);
  const [exportFormat, setExportFormat] = useState("pdf");

  const [detail, setDetail] = useState<Release | null>(null);
  const [quickReport, setQuickReport] = useState<string | null>(null);

  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastId = useRef(0);

  const dismissToast = useCallback(() => setToast(null), []);
  const notify = useCallback(
    (message: string, detailText?: string, tone: ToastTone = "success") => {
      toastId.current += 1;
      setToast({ id: toastId.current, message, detail: detailText, tone });
    },
    [],
  );

  const filtersDirty =
    filters.range !== defaultFilters.range ||
    filters.project !== defaultFilters.project ||
    filters.release !== defaultFilters.release ||
    filters.environment !== defaultFilters.environment;

  const filteredReleases = releaseRows.filter((release) => {
    if (filters.release !== "all" && release.version !== filters.release) {
      return false;
    }
    if (
      filters.environment !== "all" &&
      release.environment.toLowerCase() !== filters.environment
    ) {
      return false;
    }
    return true;
  });

  const projectLabel =
    projects.find((project) => project.value === filters.project)?.label ??
    "Customer Portal Revamp";

  function update(patch: Partial<Filters>) {
    setFilters((current) => ({ ...current, ...patch }));
  }

  function exportReport(format = exportFormat) {
    setExportOpen(false);
    const rows = filteredReleases.map((release) =>
      [
        release.id,
        release.version,
        release.scope,
        release.environment,
        release.status,
        release.deployedAt,
        release.cost,
      ].join(","),
    );
    const header = "Release,Version,Scope,Environment,Status,Deployed At,Cost";
    const payload =
      format === "json"
        ? JSON.stringify(
            {
              project: projectLabel,
              window: timeRanges.find((range) => range.value === filters.range)?.label,
              releases: filteredReleases,
            },
            null,
            2,
          )
        : format === "csv"
          ? `${header}\n${rows.join("\n")}`
          : [
              `NexForge AI — ${projectLabel} Delivery Report`,
              `Window: ${timeRanges.find((range) => range.value === filters.range)?.label}`,
              `Environment: ${filters.environment === "all" ? "All" : filters.environment}`,
              "",
              header,
              ...rows,
              "",
              `Total cost: $${filteredReleases.reduce((sum, release) => sum + release.cost, 0)}`,
            ].join("\n");

    const type =
      format === "json"
        ? "application/json"
        : format === "csv"
          ? "text/csv;charset=utf-8"
          : "text/plain;charset=utf-8";
    const extension = format === "json" ? "json" : format === "csv" ? "csv" : "txt";

    const blob = new Blob([payload], { type });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `customer-portal-report.${extension}`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);

    notify(
      "Report exported",
      `${filteredReleases.length} releases · ${format.toUpperCase()}`,
    );
  }

  function createReport() {
    const title = createName.trim();
    if (title.length < 3) return;
    setCreateOpen(false);
    setCreateName("");
    notify("Report created", `“${title}” · ${projectLabel}`);
    setTab(
      quickReports.find((report) => report.id === createType)
        ? (createType === "release-summary"
            ? "delivery"
            : createType === "traceability"
              ? "requirements"
              : createType === "agent-performance"
                ? "agents"
                : "cost")
        : "overview",
    );
  }

  function saveSchedule() {
    setScheduleOpen(false);
    notify(
      "Schedule saved",
      `${scheduleOptions.find((option) => option.value === schedule)?.label} · ${scheduleRecipients}`,
    );
  }

  function drill(id: string) {
    const map: Record<string, ReportTab> = {
      releases: "releases",
      requirements: "requirements",
      build: "quality",
      deploy: "delivery",
      cost: "cost",
    };
    setTab(map[id] ?? "overview");
  }

  const total = 4320;

  return (
    <>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-brand/25 bg-brand-soft text-brand">
            <Icon name="bar-chart" className="h-5 w-5" strokeWidth={1.8} />
          </span>
          <div className="min-w-0">
            <h1 className="text-[23px] font-semibold leading-tight tracking-[-0.03em] text-ink">
              Reports
            </h1>
            <p className="mt-1 max-w-[620px] text-[12.5px] leading-relaxed text-muted">
              Delivery outcomes, requirement traceability and cost per accepted
              release.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="primary" size="lg" onClick={() => setCreateOpen(true)}>
            <Icon name="plus" className="h-3.5 w-3.5" />
            Create Report
          </Button>
          <Button size="lg" onClick={() => setScheduleOpen(true)}>
            <Icon name="calendar" className="h-3.5 w-3.5" />
            Schedule
          </Button>
          <Button size="lg" onClick={() => setExportOpen(true)}>
            <Icon name="download" className="h-3.5 w-3.5" />
            Export
            <Icon name="chevron-down" className="h-3 w-3" />
          </Button>
        </div>
      </div>

      <div
        role="tablist"
        aria-label="Report views"
        className="no-scrollbar -mx-1 flex items-center gap-0.5 overflow-x-auto border-b border-line px-1"
      >
        {reportTabs.map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              role="tab"
              aria-selected={active}
              onClick={() => setTab(item.id)}
              className={cn(
                "-mb-px flex shrink-0 items-center gap-1.5 rounded-t-lg border-b-2 px-3 py-2 text-[12.5px] font-medium transition-colors",
                active
                  ? "border-brand bg-gradient-to-b from-brand/10 to-transparent text-ink"
                  : "border-transparent text-muted hover:bg-elevated/40 hover:text-ink",
              )}
            >
              {item.icon ? (
                <Icon
                  name={item.icon}
                  className={cn("h-[15px] w-[15px]", active ? "text-brand" : "text-subtle")}
                  strokeWidth={1.7}
                />
              ) : null}
              <span className={cn(!item.icon && "flex items-center gap-1.5")}>
                {!item.icon ? (
                  <Icon
                    name="grid"
                    className={cn(
                      "h-[15px] w-[15px]",
                      active ? "text-brand" : "text-subtle",
                    )}
                    strokeWidth={1.7}
                  />
                ) : null}
                {item.label}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-3 space-y-3">
        <div className="flex flex-wrap items-end gap-2">
          <FilterBlock label="Time Range" className="flex-1 basis-[calc(50%-0.5rem)] sm:max-w-[168px] sm:flex-none">
            <FilterSelect
              value={filters.range}
              onChange={(value) => update({ range: value })}
              options={timeRanges}
              ariaLabel="Time range"
              size="md"
            />
          </FilterBlock>
          <FilterBlock label="Project" className="flex-1 basis-[calc(50%-0.5rem)] sm:max-w-[220px] sm:flex-none">
            <FilterSelect
              value={filters.project}
              onChange={(value) => update({ project: value })}
              options={projects}
              ariaLabel="Project"
              size="md"
            />
          </FilterBlock>
          <FilterBlock label="Release" className="flex-1 basis-[calc(50%-0.5rem)] sm:max-w-[172px] sm:flex-none">
            <FilterSelect
              value={filters.release}
              onChange={(value) => update({ release: value })}
              options={releases}
              ariaLabel="Release"
              size="md"
            />
          </FilterBlock>
          <FilterBlock label="Environment" className="flex-1 basis-[calc(50%-0.5rem)] sm:max-w-[186px] sm:flex-none">
            <FilterSelect
              value={filters.environment}
              onChange={(value) => update({ environment: value })}
              options={environments}
              ariaLabel="Environment"
              size="md"
            />
          </FilterBlock>

          <button
            type="button"
            onClick={() => setFilters(defaultFilters)}
            disabled={!filtersDirty}
            className="ml-auto inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-[11.5px] font-medium text-brand transition-colors hover:text-brand-strong disabled:pointer-events-none disabled:opacity-40"
          >
            <Icon name="refresh" className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>

        {tab === "overview" ? (
          <div className="space-y-3">
            <ReportKpiStrip kpis={kpis} onDrill={drill} />

            <div className="grid gap-3 lg:grid-cols-2 xl:grid-cols-3">
              <section className="nf-card flex min-w-0 flex-col">
                <div className="flex items-center gap-2 px-4 pb-1.5 pt-3.5">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-line bg-elevated text-brand">
                    <Icon name="layers" className="h-3.5 w-3.5" />
                  </span>
                  <h2 className="text-[13px] font-semibold text-ink">SDLC Progress</h2>
                </div>
                <div className="flex flex-1 items-center px-4 py-3">
                  <SdlcDonut
                    compact
                    slices={sdlcProgress}
                    centerValue="78%"
                    centerLabel="Completed"
                  />
                </div>
              </section>

              <section className="nf-card flex min-w-0 flex-col">
                <div className="flex items-center gap-2 px-4 pb-1.5 pt-3.5">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-line bg-elevated text-brand">
                    <Icon name="trending-up" className="h-3.5 w-3.5" />
                  </span>
                  <h2 className="text-[13px] font-semibold text-ink">Delivery Velocity</h2>
                </div>
                <div className="flex-1 px-3 pb-3 pt-1">
                  <VelocityChart data={velocity} />
                </div>
              </section>

              <section className="nf-card flex min-w-0 flex-col lg:col-span-2 xl:col-span-1">
                <div className="flex items-center gap-2 px-4 pb-1.5 pt-3.5">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-line bg-elevated text-brand">
                    <Icon name="coins" className="h-3.5 w-3.5" />
                  </span>
                  <h2 className="text-[13px] font-semibold text-ink">
                    Cost by SDLC Phase
                  </h2>
                </div>
                <div className="flex-1 px-3 pb-3 pt-1">
                  <CostBars data={costByPhase} />
                </div>
              </section>
            </div>

            <div className="grid gap-3 xl:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]">
              <RecentReleases
                releases={filteredReleases}
                onViewAll={() => setTab("releases")}
                onOpen={setDetail}
              />
              <QuickReports
                reports={quickReports}
                onOpen={(id) => {
                  setQuickReport(id);
                }}
              />
            </div>
          </div>
        ) : null}

        {tab === "delivery" ? <DeliveryPanel /> : null}
        {tab === "requirements" ? <RequirementsPanel /> : null}
        {tab === "quality" ? <QualityPanel /> : null}
        {tab === "cost" ? <CostPanel /> : null}
        {tab === "agents" ? <AgentsPanel /> : null}
        {tab === "releases" ? (
          <ReleasesPanel
            onOpen={(id) => {
              const match = releaseRows.find((release) => release.id === id);
              if (match) setDetail(match);
            }}
          />
        ) : null}
      </div>

      <Dialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create report"
        subtitle="Choose the report type and scope. Reports are generated from the current window."
        width={500}
        footer={
          <>
            <Button size="md" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="md"
              onClick={createReport}
              disabled={createName.trim().length < 3}
            >
              <Icon name="plus" className="h-3.5 w-3.5" />
              Create report
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <label className="block">
            <span className="mb-1 block text-[10px] font-medium uppercase tracking-[0.08em] text-subtle">
              Report name
            </span>
            <input
              value={createName}
              onChange={(event) => setCreateName(event.target.value)}
              placeholder="e.g. Q3 Delivery Evidence Pack"
              className="h-9 w-full rounded-lg border border-line bg-elevated/60 px-3 text-[12px] text-ink outline-none transition-colors placeholder:text-subtle focus:border-brand/60"
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-[10px] font-medium uppercase tracking-[0.08em] text-subtle">
              Report type
            </span>
            <select
              value={createType}
              onChange={(event) => setCreateType(event.target.value)}
              aria-label="Report type"
              className="h-9 w-full rounded-lg border border-line bg-elevated/60 px-2.5 text-[12px] text-ink outline-none focus:border-brand/60"
            >
              {quickReports.map((report) => (
                <option key={report.id} value={report.id}>
                  {report.title}
                </option>
              ))}
            </select>
          </label>

          <div className="rounded-lg border border-line bg-elevated/30 px-3 py-2.5">
            <p className="text-[10px] font-medium text-ink">Scope</p>
            <div className="mt-1 flex flex-wrap gap-1">
              {[projectLabel, filters.environment === "all" ? "All environments" : filters.environment, timeRanges.find((range) => range.value === filters.range)?.label ?? "Last 30 Days"].map(
                (chip) => (
                  <span
                    key={chip}
                    className="rounded border border-line bg-surface px-1.5 py-0.5 text-[9.5px] text-subtle"
                  >
                    {chip}
                  </span>
                ),
              )}
            </div>
          </div>
        </div>
      </Dialog>

      <Dialog
        open={scheduleOpen}
        onClose={() => setScheduleOpen(false)}
        title="Schedule report delivery"
        subtitle="Reports are generated and emailed to the recipients below."
        width={500}
        footer={
          <>
            <Button size="md" onClick={() => setScheduleOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="md" onClick={saveSchedule}>
              <Icon name="calendar" className="h-3.5 w-3.5" />
              Save schedule
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <label className="block">
            <span className="mb-1 block text-[10px] font-medium uppercase tracking-[0.08em] text-subtle">
              Frequency
            </span>
            <select
              value={schedule}
              onChange={(event) => setSchedule(event.target.value)}
              aria-label="Schedule frequency"
              className="h-9 w-full rounded-lg border border-line bg-elevated/60 px-2.5 text-[12px] text-ink outline-none focus:border-brand/60"
            >
              {scheduleOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1 block text-[10px] font-medium uppercase tracking-[0.08em] text-subtle">
              Recipients
            </span>
            <input
              value={scheduleRecipients}
              onChange={(event) => setScheduleRecipients(event.target.value)}
              className="h-9 w-full rounded-lg border border-line bg-elevated/60 px-3 text-[11.5px] text-ink outline-none focus:border-brand/60"
            />
          </label>

          <div className="rounded-lg border border-brand/25 bg-brand-soft px-3 py-2.5">
            <p className="flex items-center gap-1.5 text-[10.5px] font-medium text-brand">
              <Icon name="info" className="h-3.5 w-3.5" />
              Delivery includes evidence
            </p>
            <p className="mt-0.5 text-[10.5px] leading-relaxed text-muted">
              Each scheduled run attaches the release evidence pack, traceability
              matrix and cost breakdown for the selected window.
            </p>
          </div>
        </div>
      </Dialog>

      <Dialog
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        title="Export report"
        subtitle={`${filteredReleases.length} releases in the current window`}
        width={460}
        footer={
          <>
            <Button size="md" onClick={() => setExportOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="md" onClick={() => exportReport()}>
              <Icon name="download" className="h-3.5 w-3.5" />
              Export
            </Button>
          </>
        }
      >
        <div className="space-y-1.5">
          {exportFormats.map((format) => {
            const active = exportFormat === format.value;
            return (
              <label
                key={format.value}
                className={cn(
                  "flex cursor-pointer items-start gap-2.5 rounded-lg border px-2.5 py-2 transition-colors",
                  active
                    ? "border-brand/50 bg-brand-soft"
                    : "border-line hover:border-line-strong hover:bg-elevated/40",
                )}
              >
                <input
                  type="radio"
                  name="export-format"
                  checked={active}
                  onChange={() => setExportFormat(format.value)}
                  className="mt-0.5 h-3.5 w-3.5 accent-brand"
                />
                <span className="min-w-0 flex-1">
                  <span className="block text-[11.5px] font-medium text-ink">
                    {format.label}
                  </span>
                  <span className="block text-[10px] text-subtle">{format.detail}</span>
                </span>
              </label>
            );
          })}
        </div>
      </Dialog>

      <Dialog
        open={Boolean(detail)}
        onClose={() => setDetail(null)}
        title={detail ? detail.id : "Release"}
        subtitle={detail ? `${detail.version} · ${detail.environment}` : undefined}
        width={560}
        footer={
          <>
            <Button size="md" onClick={() => setDetail(null)}>
              Close
            </Button>
            <Button
              variant="primary"
              size="md"
              onClick={() => {
                if (!detail) return;
                const release = detail;
                setDetail(null);
                setReleaseRows((current) =>
                  current.map((row) =>
                    row.id === release.id
                      ? { ...row, status: "in-progress" as const }
                      : row,
                  ),
                );
                notify("Deployment started", `${release.id} · ${release.environment}`);
              }}
            >
              <Icon name="rocket" className="h-3.5 w-3.5" />
              Re-deploy
            </Button>
          </>
        }
      >
        {detail ? (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {[
                ["Status", detail.status === "successful" ? "Successful" : detail.status === "failed" ? "Failed" : "In progress"],
                ["Cost", `$${detail.cost}`],
                ["Deployed", detail.deployedAt],
                ["Scope", detail.scope],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="rounded-lg border border-line bg-elevated/40 px-2.5 py-2"
                >
                  <p className="text-[9px] uppercase tracking-wide text-subtle">
                    {label}
                  </p>
                  <p className="mt-0.5 truncate text-[10.5px] font-medium text-ink">
                    {value}
                  </p>
                </div>
              ))}
            </div>

            <div>
              <p className="nf-eyebrow">Evidence pack</p>
              <ul className="mt-1 divide-y divide-line rounded-lg border border-line">
                {[
                  "Artifacts and digests",
                  "Test evidence and coverage",
                  "Requirement traceability",
                  "Approvals and gate sign-off",
                  "SBOM and security findings",
                ].map((item, index) => (
                  <li
                    key={item}
                    className="flex items-center gap-2 px-2.5 py-1.5 text-[10.5px] text-muted"
                  >
                    <Icon
                      name={index === 4 && detail.status === "failed" ? "x" : "check-circle"}
                      className={cn(
                        "h-3 w-3",
                        index === 4 && detail.status === "failed"
                          ? "text-danger"
                          : "text-success",
                      )}
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex items-center justify-between gap-2 rounded-lg border border-line bg-elevated/30 px-2.5 py-2">
              <span className="text-[10px] text-subtle">
                Total reported spend (30 days)
              </span>
              <span className="font-mono text-[11px] font-semibold text-ink tnum">
                ${total.toLocaleString()}
              </span>
            </div>
          </div>
        ) : null}
      </Dialog>

      <Dialog
        open={Boolean(quickReport)}
        onClose={() => setQuickReport(null)}
        title={quickReports.find((report) => report.id === quickReport)?.title ?? "Report"}
        subtitle={quickReports.find((report) => report.id === quickReport)?.detail}
        width={520}
        footer={
          <>
            <Button size="md" onClick={() => setQuickReport(null)}>
              Close
            </Button>
            <Button
              variant="primary"
              size="md"
              onClick={() => {
                const id = quickReport;
                setQuickReport(null);
                setTab(
                  id === "release-summary"
                    ? "delivery"
                    : id === "traceability"
                      ? "requirements"
                      : id === "agent-performance"
                        ? "agents"
                        : "cost",
                );
                notify("Report opened", "Scoped to the current filters");
              }}
            >
              Open report
              <Icon name="arrow-right" className="h-3.5 w-3.5" />
            </Button>
          </>
        }
      >
        <div className="space-y-2">
          {[
            ["Window", timeRanges.find((range) => range.value === filters.range)?.label ?? "Last 30 Days"],
            ["Project", projectLabel],
            ["Release", releases.find((release) => release.value === filters.release)?.label ?? "All Releases"],
            ["Environment", environments.find((env) => env.value === filters.environment)?.label ?? "All Environments"],
          ].map(([label, value]) => (
            <div
              key={label}
              className="flex items-center justify-between gap-3 rounded-lg border border-line bg-elevated/30 px-2.5 py-1.5"
            >
              <span className="text-[10px] uppercase tracking-wide text-subtle">
                {label}
              </span>
              <span className="truncate text-[11px] font-medium text-ink">{value}</span>
            </div>
          ))}
          <div className="flex flex-wrap gap-1 pt-1">
            {["PDF", "CSV", "JSON"].map((format) => (
              <Badge key={format} tone="neutral" className="rounded-md px-1.5 py-[2px] text-[9.5px]">
                {format}
              </Badge>
            ))}
          </div>
        </div>
      </Dialog>

      <ToastViewport toast={toast} onDismiss={dismissToast} />
    </>
  );
}

function FilterBlock({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <label className={cn("block min-w-0", className)}>
      <span className="mb-1 block text-[10px] font-medium text-subtle">{label}</span>
      {children}
    </label>
  );
}
