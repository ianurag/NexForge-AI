"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/workflows/dialog";
import {
  ToastViewport,
  type ToastMessage,
  type ToastTone,
} from "@/components/workflows/toast";
import { ArtifactPanel } from "./artifact-panel";
import { InsightsPanel } from "./insights-panel";
import {
  RequirementsTable,
  type BulkAction,
  type RequirementFilters,
  type RequirementTab,
} from "./requirements-table";
import {
  assignees,
  initialArtifacts,
  initialRequirements,
  type ArtifactKind,
  type Requirement,
  type RequirementArtifact,
  type RequirementPriority,
  type RequirementStatus,
  type RequirementType,
} from "./data";

const emptyFilters: RequirementFilters = {
  type: "all",
  priority: "all",
  status: "all",
  assignee: "all",
};

const statusTone: Record<
  RequirementStatus,
  "success" | "warn" | "info" | "danger"
> = {
  Approved: "success",
  "In Review": "warn",
  Open: "info",
  "With Conflicts": "danger",
};

export function RequirementsView({ projectName }: { projectName: string }) {
  const [requirements, setRequirements] = useState<Requirement[]>(initialRequirements);
  const [artifacts, setArtifacts] = useState<RequirementArtifact[]>(initialArtifacts);
  const [selectedArtifactId, setSelectedArtifactId] = useState(
    initialArtifacts[0]?.id ?? "",
  );

  const [tab, setTab] = useState<RequirementTab>("all");
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<RequirementFilters>(emptyFilters);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastId = useRef(0);
  const timers = useRef<number[]>([]);

  const [renameTarget, setRenameTarget] = useState<RequirementArtifact | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [removeTarget, setRemoveTarget] = useState<RequirementArtifact | null>(null);
  const [deleteTargets, setDeleteTargets] = useState<{
    ids: string[];
    label: string;
  } | null>(null);

  const [detail, setDetail] = useState<{
    mode: "view" | "edit";
    id: string;
  } | null>(null);

  const [extractOpen, setExtractOpen] = useState(false);
  const [extractSource, setExtractSource] = useState(initialArtifacts[0]?.id ?? "");
  const [extractDeep, setExtractDeep] = useState(false);
  const [extracting, setExtracting] = useState(false);

  const [traceOpen, setTraceOpen] = useState(false);
  const [srsOpen, setSrsOpen] = useState(false);
  const [srsVersion, setSrsVersion] = useState("v2.1");
  const [srsFormat, setSrsFormat] = useState("Markdown");

  const dismissToast = useCallback(() => setToast(null), []);

  const notify = useCallback(
    (message: string, detailText?: string, tone: ToastTone = "success") => {
      toastId.current += 1;
      setToast({ id: toastId.current, message, detail: detailText, tone });
    },
    [],
  );

  useEffect(() => {
    const list = timers.current;
    return () => {
      list.forEach((timer) => window.clearTimeout(timer));
    };
  }, []);

  const totals = useMemo(
    () => ({
      total: requirements.length,
      functional: requirements.filter((r) => r.type === "Functional").length,
      nonFunctional: requirements.filter((r) => r.type === "Non-Functional").length,
      constraints: requirements.filter((r) => r.type === "Constraint").length,
      approved: requirements.filter((r) => r.status === "Approved").length,
      inReview: requirements.filter((r) => r.status === "In Review").length,
      open: requirements.filter((r) => r.status === "Open").length,
      conflicts: requirements.filter((r) => r.status === "With Conflicts").length,
    }),
    [requirements],
  );

  const tabCounts: Record<RequirementTab, number> = {
    all: totals.total,
    functional: totals.functional,
    "non-functional": totals.nonFunctional,
    constraints: totals.constraints,
    open: totals.inReview + totals.open,
  };

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();

    return requirements.filter((requirement) => {
      if (tab === "functional" && requirement.type !== "Functional") return false;
      if (tab === "non-functional" && requirement.type !== "Non-Functional") {
        return false;
      }
      if (tab === "constraints" && requirement.type !== "Constraint") return false;
      if (
        tab === "open" &&
        requirement.status !== "In Review" &&
        requirement.status !== "Open"
      ) {
        return false;
      }

      if (filters.type !== "all" && requirement.type !== filters.type) return false;
      if (filters.priority !== "all" && requirement.priority !== filters.priority) {
        return false;
      }
      if (filters.status !== "all" && requirement.status !== filters.status) {
        return false;
      }
      if (filters.assignee !== "all" && requirement.assignee !== filters.assignee) {
        return false;
      }
      if (
        query &&
        !requirement.title.toLowerCase().includes(query) &&
        !requirement.id.toLowerCase().includes(query)
      ) {
        return false;
      }

      return true;
    });
  }, [requirements, tab, filters, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const selectedArtifact =
    artifacts.find((artifact) => artifact.id === selectedArtifactId) ?? null;
  const detailRequirement = detail
    ? requirements.find((requirement) => requirement.id === detail.id) ?? null
    : null;

  function handleTab(next: RequirementTab) {
    setTab(next);
    setPage(1);
  }

  function handleSearch(value: string) {
    setSearch(value);
    setPage(1);
  }

  function handleFilters(next: RequirementFilters) {
    setFilters(next);
    setPage(1);
  }

  function toggleRow(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function togglePage(checked: boolean) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      paged.forEach((requirement) => {
        if (checked) next.add(requirement.id);
        else next.delete(requirement.id);
      });
      return next;
    });
  }

  function handleBulk(action: BulkAction) {
    const ids = [...selectedIds];
    if (ids.length === 0) return;

    if (action === "delete") {
      setDeleteTargets({ ids, label: `${ids.length} selected requirements` });
      return;
    }

    if (action === "export") {
      const chosen = requirements.filter((requirement) => ids.includes(requirement.id));
      exportRequirementsCsv(chosen, `customer-portal-requirements-selection.csv`);
      notify("Selection exported", `${chosen.length} requirements written to CSV`);
      return;
    }

    if (action === "assign") {
      setRequirements((prev) =>
        prev.map((requirement) =>
          ids.includes(requirement.id)
            ? { ...requirement, assignee: "AR" }
            : requirement,
        ),
      );
      notify("Requirements assigned", `${ids.length} assigned to A. Rao`);
      return;
    }

    const nextStatus: RequirementStatus =
      action === "approve" ? "Approved" : "In Review";

    setRequirements((prev) =>
      prev.map((requirement) =>
        ids.includes(requirement.id)
          ? { ...requirement, status: nextStatus }
          : requirement,
      ),
    );
    notify(
      action === "approve" ? "Requirements approved" : "Moved to review",
      `${ids.length} requirements updated in the working baseline`,
    );
    setSelectedIds(new Set());
  }

  function confirmDelete() {
    if (!deleteTargets) return;
    const ids = deleteTargets.ids;
    setRequirements((prev) =>
      prev.filter((requirement) => !ids.includes(requirement.id)),
    );
    setSelectedIds((prev) => {
      const next = new Set(prev);
      ids.forEach((id) => next.delete(id));
      return next;
    });
    notify(
      ids.length === 1 ? "Requirement deleted" : `${ids.length} requirements deleted`,
      deleteTargets.label,
      "danger",
    );
    setDeleteTargets(null);
  }

  function handleAddArtifact(file: File) {
    const kind = kindForFile(file.name);
    const sizeMb = file.size / (1024 * 1024);
    const artifact: RequirementArtifact = {
      id: `art-${Date.now()}`,
      name: file.name,
      kind,
      meta: `${kind.toUpperCase()} · ${formatSize(file.size)}`,
      sizeMb,
      updated: "Just now",
      content: `Uploaded requirement source: ${file.name}\nImported into ${projectName}.`,
    };
    setArtifacts((prev) => [artifact, ...prev]);
    setSelectedArtifactId(artifact.id);
    notify("Artifact added", `${file.name} · linked to the working baseline`);
  }

  function handleDownloadArtifact(artifact: RequirementArtifact) {
    saveFile(artifact.name, artifact.content);
    notify("Download started", `${artifact.name} · ${artifact.meta}`);
  }

  function handleDownloadAll() {
    const lines = [
      `${projectName} — Requirement Artifacts`,
      `Exported ${new Date().toLocaleString()}`,
      "",
      ...artifacts.map(
        (artifact, index) =>
          `${index + 1}. ${artifact.name}\n   ${artifact.meta} · updated ${artifact.updated}`,
      ),
      "",
      `Selected source: ${selectedArtifact?.name ?? "—"}`,
    ];
    saveFile(
      `${slugify(projectName)}-requirements-artifacts.txt`,
      lines.join("\n"),
      "text/plain;charset=utf-8",
    );
    notify("Download prepared", `${artifacts.length} artifacts · ${artifacts.reduce((sum, artifact) => sum + artifact.sizeMb, 0).toFixed(1)} MB`);
  }

  function openRename(artifact: RequirementArtifact) {
    setRenameTarget(artifact);
    setRenameValue(artifact.name);
  }

  function confirmRename() {
    if (!renameTarget) return;
    const name = renameValue.trim();
    if (!name) return;
    const kind = kindForFile(name);
    setArtifacts((prev) =>
      prev.map((artifact) =>
        artifact.id === renameTarget.id
          ? {
              ...artifact,
              name,
              kind,
              meta: `${kind.toUpperCase()} · ${formatSize(artifact.sizeMb * 1024 * 1024)}`,
            }
          : artifact,
      ),
    );
    notify("Artifact renamed", name);
    setRenameTarget(null);
  }

  function confirmRemoveArtifact() {
    if (!removeTarget) return;
    const remaining = artifacts.filter((artifact) => artifact.id !== removeTarget.id);
    setArtifacts(remaining);
    if (selectedArtifactId === removeTarget.id) {
      setSelectedArtifactId(remaining[0]?.id ?? "");
    }
    notify("Artifact removed", removeTarget.name, "danger");
    setRemoveTarget(null);
  }

  function handleCopy(requirement: Requirement) {
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard
        .writeText(requirement.id)
        .then(() => notify("Requirement ID copied", requirement.id))
        .catch(() => notify("Copy unavailable", "Clipboard access was blocked.", "danger"));
    } else {
      notify("Requirement ID", requirement.id, "info");
    }
  }

  function saveRequirement(updated: Requirement) {
    setRequirements((prev) =>
      prev.map((requirement) =>
        requirement.id === updated.id ? updated : requirement,
      ),
    );
    notify("Requirement updated", `${updated.id} · ${updated.status}`);
    setDetail(null);
  }

  function openExtraction() {
    setExtractSource(selectedArtifactId);
    setExtractOpen(true);
  }

  function startExtraction() {
    const source =
      artifacts.find((artifact) => artifact.id === extractSource)?.name ??
      selectedArtifact?.name ??
      "All sources";
    setExtractOpen(false);
    setExtracting(true);
    notify(
      "Requirement extraction started",
      `${source} · ${extractDeep ? "deep scan" : "standard scan"}`,
      "info",
    );
    const timer = window.setTimeout(() => {
      setExtracting(false);
      notify(
        "Extraction complete",
        "3 requirements refreshed · 0 new · conflicts checked",
      );
    }, 2400);
    timers.current.push(timer);
  }

  function startSrs() {
    setSrsOpen(false);
    notify(
      "SRS generation started",
      `${srsVersion} · ${srsFormat} · requires G1 review`,
      "info",
    );
    const timer = window.setTimeout(() => {
      notify(
        "SRS draft ready",
        `${srsVersion} contains all ${requirements.length} requirements`,
      );
    }, 2600);
    timers.current.push(timer);
  }

  function exportMatrix() {
    const header = "Requirement ID,Requirement,Architecture,Build,Test,Coverage\n";
    const body = requirements
      .map(
        (requirement, index) =>
          [
            requirement.id,
            requirement.title,
            `ADR-${String((index % 12) + 1).padStart(3, "0")}`,
            `PR-${1180 + index}`,
            `TC-${200 + index}`,
            requirement.status === "Approved" ? "Verified" : "Partial",
          ]
            .map(csvCell)
            .join(","),
      )
      .join("\n");
    saveFile(
      "customer-portal-traceability-matrix.csv",
      `${header}${body}`,
      "text/csv;charset=utf-8",
    );
    notify("Matrix exported", `${requirements.length} requirement links written to CSV`);
  }

  return (
    <>
      <div className="grid min-w-0 grid-cols-1 gap-3 lg:grid-cols-[236px_minmax(0,1fr)] min-[1480px]:grid-cols-[240px_minmax(0,1fr)_276px]">
        <ArtifactPanel
          artifacts={artifacts}
          selectedId={selectedArtifactId}
          onSelect={setSelectedArtifactId}
          onAddFile={handleAddArtifact}
          onDownload={handleDownloadArtifact}
          onDownloadAll={handleDownloadAll}
          onRename={openRename}
          onRemove={setRemoveTarget}
        />

        <RequirementsTable
          rows={paged}
          filteredCount={filtered.length}
          total={totals.total}
          page={safePage}
          pageSize={pageSize}
          tab={tab}
          tabCounts={tabCounts}
          search={search}
          filters={filters}
          selectedIds={selectedIds}
          selectedArtifactName={selectedArtifact?.name ?? "No source selected"}
          onSearch={handleSearch}
          onTab={handleTab}
          onFilters={handleFilters}
          onPage={setPage}
          onPageSize={(size) => {
            setPageSize(size);
            setPage(1);
          }}
          onToggleRow={toggleRow}
          onTogglePage={togglePage}
          onBulk={handleBulk}
          onView={(requirement) => setDetail({ mode: "view", id: requirement.id })}
          onEdit={(requirement) => setDetail({ mode: "edit", id: requirement.id })}
          onCopy={handleCopy}
          onDelete={(requirement) =>
            setDeleteTargets({ ids: [requirement.id], label: requirement.id })
          }
        />

        <div className="min-w-0 lg:col-span-2 min-[1480px]:col-span-1">
          <InsightsPanel
            totals={totals}
            coverage={87}
            extracting={extracting}
            onFilterType={(type) => {
              setFilters(emptyFilters);
              setSearch("");
              setPage(1);
              if (type === "all") setTab("all");
              else if (type === "Functional") setTab("functional");
              else if (type === "Non-Functional") setTab("non-functional");
              else setTab("constraints");
            }}
            onExtract={openExtraction}
            onTraceability={() => setTraceOpen(true)}
            onGenerateSrs={() => setSrsOpen(true)}
          />
        </div>
      </div>

      <Dialog
        open={Boolean(renameTarget)}
        onClose={() => setRenameTarget(null)}
        title="Rename artifact"
        subtitle="The display name is used in the workspace and export manifest."
        width={440}
        footer={
          <>
            <Button size="md" onClick={() => setRenameTarget(null)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="md"
              onClick={confirmRename}
              disabled={!renameValue.trim()}
            >
              <Icon name="save" className="h-3.5 w-3.5" />
              Save name
            </Button>
          </>
        }
      >
        <label className="block">
          <span className="nf-label mb-1 block">Artifact name</span>
          <input
            value={renameValue}
            onChange={(event) => setRenameValue(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") confirmRename();
            }}
            className="h-9 w-full rounded-lg border border-line bg-elevated/60 px-3 text-[12px] text-ink outline-none transition-colors focus:border-brand/60"
          />
        </label>
      </Dialog>

      <Dialog
        open={Boolean(removeTarget)}
        onClose={() => setRemoveTarget(null)}
        title="Remove artifact?"
        subtitle="The requirement baseline stays intact; extracted links are preserved."
        width={440}
        footer={
          <>
            <Button size="md" onClick={() => setRemoveTarget(null)}>
              Cancel
            </Button>
            <Button variant="danger" size="md" onClick={confirmRemoveArtifact}>
              <Icon name="trash" className="h-3.5 w-3.5" />
              Remove artifact
            </Button>
          </>
        }
      >
        <p className="text-[12px] leading-relaxed text-muted">
          Remove{" "}
          <span className="font-medium text-ink">“{removeTarget?.name}”</span> from
          this project’s source set. You can add it again from the artifact panel.
        </p>
      </Dialog>

      <Dialog
        open={Boolean(deleteTargets)}
        onClose={() => setDeleteTargets(null)}
        title={
          deleteTargets && deleteTargets.ids.length > 1
            ? "Delete selected requirements?"
            : "Delete requirement?"
        }
        subtitle="Removed requirements are excluded from the G1 baseline and the traceability matrix."
        width={460}
        footer={
          <>
            <Button size="md" onClick={() => setDeleteTargets(null)}>
              Cancel
            </Button>
            <Button variant="danger" size="md" onClick={confirmDelete}>
              <Icon name="trash" className="h-3.5 w-3.5" />
              Delete
            </Button>
          </>
        }
      >
        <p className="text-[12px] leading-relaxed text-muted">
          You are about to delete{" "}
          <span className="font-medium text-ink">
            {deleteTargets?.label ?? "this requirement"}
          </span>
          . This cannot be undone in the demo workspace.
        </p>
      </Dialog>

      <RequirementDialog
        requirement={detailRequirement}
        mode={detail?.mode ?? "view"}
        onClose={() => setDetail(null)}
        onModeChange={(mode) =>
          detail ? setDetail({ ...detail, mode }) : undefined
        }
        onSave={saveRequirement}
      />

      <Dialog
        open={extractOpen}
        onClose={() => setExtractOpen(false)}
        title="Extract requirements"
        subtitle="The Requirements Agent scans source artifacts for new or changed statements."
        width={520}
        footer={
          <>
            <Button size="md" onClick={() => setExtractOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="md" onClick={startExtraction}>
              <Icon name="sparkles" className="h-3.5 w-3.5" />
              Run extraction
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <FormField label="Source artifact">
            <select
              value={extractSource}
              onChange={(event) => setExtractSource(event.target.value)}
              className="h-9 w-full rounded-lg border border-line bg-elevated/60 px-2.5 text-[12px] text-ink outline-none focus:border-brand/60"
            >
              {artifacts.map((artifact) => (
                <option key={artifact.id} value={artifact.id}>
                  {artifact.name}
                </option>
              ))}
            </select>
          </FormField>

          <label className="flex items-start gap-2 rounded-lg border border-line bg-elevated/30 px-3 py-2.5">
            <input
              type="checkbox"
              checked={extractDeep}
              onChange={(event) => setExtractDeep(event.target.checked)}
              className="mt-0.5 h-3.5 w-3.5 accent-brand"
            />
            <span>
              <span className="block text-[11.5px] font-medium text-ink">
                Deep scan
              </span>
              <span className="block text-[10.5px] text-subtle">
                Re-read every page and surface clarifications alongside the diff.
              </span>
            </span>
          </label>

          <div className="rounded-lg border border-brand/25 bg-brand-soft px-3 py-2.5">
            <p className="flex items-center gap-1.5 text-[10.5px] font-medium text-brand">
              <Icon name="info" className="h-3.5 w-3.5" />
              Source of truth
            </p>
            <p className="mt-0.5 text-[10.5px] leading-relaxed text-muted">
              Results stay in a working draft until the G1 baseline is approved.
              Existing IDs are preserved where the statement matches.
            </p>
          </div>
        </div>
      </Dialog>

      <Dialog
        open={srsOpen}
        onClose={() => setSrsOpen(false)}
        title="Generate SRS"
        subtitle="Build a software requirements specification from the current baseline."
        width={500}
        footer={
          <>
            <Button size="md" onClick={() => setSrsOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="md" onClick={startSrs}>
              <Icon name="sparkles" className="h-3.5 w-3.5" />
              Generate SRS
            </Button>
          </>
        }
      >
        <div className="grid grid-cols-2 gap-3">
          <FormField label="Version">
            <select
              value={srsVersion}
              onChange={(event) => setSrsVersion(event.target.value)}
              className="h-9 w-full rounded-lg border border-line bg-elevated/60 px-2.5 text-[12px] text-ink outline-none focus:border-brand/60"
            >
              <option value="v2.1">v2.1 (draft)</option>
              <option value="v2.0">v2.0 (baseline)</option>
              <option value="v1.9">v1.9 (archived)</option>
            </select>
          </FormField>
          <FormField label="Format">
            <select
              value={srsFormat}
              onChange={(event) => setSrsFormat(event.target.value)}
              className="h-9 w-full rounded-lg border border-line bg-elevated/60 px-2.5 text-[12px] text-ink outline-none focus:border-brand/60"
            >
              <option>Markdown</option>
              <option>DOCX</option>
              <option>PDF</option>
            </select>
          </FormField>
        </div>
        <div className="mt-3 space-y-1.5 rounded-lg border border-line bg-elevated/30 p-3">
          {[
            "Functional requirements",
            "Non-functional requirements",
            "Constraints and assumptions",
            "Traceability appendix",
          ].map((section) => (
            <label key={section} className="flex items-center gap-2 text-[11.5px] text-muted">
              <input type="checkbox" defaultChecked className="h-3.5 w-3.5 accent-brand" />
              {section}
            </label>
          ))}
        </div>
        <p className="mt-2.5 text-[10.5px] leading-relaxed text-subtle">
          The generated SRS is attached to the G1 packet and requires approver
          sign-off before the baseline freezes.
        </p>
      </Dialog>

      <Dialog
        open={traceOpen}
        onClose={() => setTraceOpen(false)}
        title="Traceability matrix"
        subtitle={`${projectName} · requirement → architecture → build → test`}
        width={760}
        footer={
          <>
            <Button size="md" onClick={() => setTraceOpen(false)}>
              Close
            </Button>
            <Button size="md" onClick={exportMatrix}>
              <Icon name="download" className="h-3.5 w-3.5" />
              Export CSV
            </Button>
          </>
        }
      >
        <div className="mb-3 grid grid-cols-3 gap-2">
          {[
            { label: "Coverage", value: "87%", tone: "text-success" },
            { label: "Verified links", value: "53", tone: "text-ink" },
            { label: "Open gaps", value: "1", tone: "text-danger" },
          ].map((metric) => (
            <div
              key={metric.label}
              className="rounded-lg border border-line bg-elevated/40 px-2.5 py-2"
            >
              <p className="text-[9px] uppercase tracking-wide text-subtle">
                {metric.label}
              </p>
              <p className={cn("mt-0.5 text-[15px] font-semibold tnum", metric.tone)}>
                {metric.value}
              </p>
            </div>
          ))}
        </div>
        <div className="overflow-x-auto rounded-lg border border-line">
          <table className="w-full min-w-[560px] text-left">
            <thead>
              <tr className="border-b border-line bg-elevated/30 text-[9.5px] text-subtle">
                <th className="px-2.5 py-2 font-medium">Requirement</th>
                <th className="px-2 py-2 font-medium">Architecture</th>
                <th className="px-2 py-2 font-medium">Build</th>
                <th className="px-2 py-2 font-medium">Test</th>
                <th className="px-2 py-2 font-medium">Coverage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {requirements.slice(0, 6).map((requirement, index) => (
                <tr key={requirement.id}>
                  <td className="max-w-[240px] px-2.5 py-2">
                    <p className="truncate text-[10.5px] font-medium text-ink">
                      {requirement.title}
                    </p>
                    <p className="font-mono text-[9px] text-subtle">{requirement.id}</p>
                  </td>
                  <td className="px-2 py-2 font-mono text-[9.5px] text-muted">
                    ADR-{String((index % 12) + 1).padStart(3, "0")}
                  </td>
                  <td className="px-2 py-2 font-mono text-[9.5px] text-muted">
                    PR-{1180 + index}
                  </td>
                  <td className="px-2 py-2 font-mono text-[9.5px] text-muted">
                    TC-{200 + index}
                  </td>
                  <td className="px-2 py-2">
                    <Badge
                      tone={index === 5 ? "danger" : "success"}
                      dot
                      className="px-1.5 py-[2px] text-[9px]"
                    >
                      {index === 5 ? "Gap" : "Verified"}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-[10px] text-subtle">
          Showing the first 6 of {requirements.length} links · full matrix available
          in the export.
        </p>
      </Dialog>

      <ToastViewport toast={toast} onDismiss={dismissToast} />
    </>
  );
}

function RequirementDialog({
  requirement,
  mode,
  onClose,
  onModeChange,
  onSave,
}: {
  requirement: Requirement | null;
  mode: "view" | "edit";
  onClose: () => void;
  onModeChange: (mode: "view" | "edit") => void;
  onSave: (requirement: Requirement) => void;
}) {
  const [draft, setDraft] = useState<Requirement | null>(requirement);

  useEffect(() => {
    setDraft(requirement);
  }, [requirement, mode]);

  if (!requirement || !draft) return null;

  return (
    <Dialog
      open
      onClose={onClose}
      title={requirement.id}
      subtitle={requirement.title}
      width={600}
      footer={
        mode === "view" ? (
          <>
            <Button size="md" onClick={onClose}>
              Close
            </Button>
            <Button variant="primary" size="md" onClick={() => onModeChange("edit")}>
              <Icon name="edit" className="h-3.5 w-3.5" />
              Edit requirement
            </Button>
          </>
        ) : (
          <>
            <Button size="md" onClick={() => onModeChange("view")}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="md"
              onClick={() => onSave(draft)}
              disabled={!draft.title.trim()}
            >
              <Icon name="save" className="h-3.5 w-3.5" />
              Save changes
            </Button>
          </>
        )
      }
    >
      {mode === "view" ? (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge tone={statusTone[requirement.status]} dot>
              {requirement.status}
            </Badge>
            <Badge tone="neutral">{requirement.type}</Badge>
            <Badge
              tone={
                requirement.priority === "High"
                  ? "danger"
                  : requirement.priority === "Medium"
                    ? "warn"
                    : "neutral"
              }
            >
              {requirement.priority} priority
            </Badge>
            <span className="ml-auto font-mono text-[9.5px] text-subtle">
              {requirement.source}
            </span>
          </div>

          <dl className="grid grid-cols-2 gap-2">
            {[
              ["Type", requirement.type],
              ["Priority", requirement.priority],
              ["Status", requirement.status],
              [
                "Assignee",
                assignees.find((person) => person.initials === requirement.assignee)
                  ?.name ?? requirement.assignee,
              ],
            ].map(([label, value]) => (
              <div
                key={label}
                className="rounded-lg border border-line bg-elevated/40 px-2.5 py-2"
              >
                <dt className="text-[9px] uppercase tracking-wide text-subtle">
                  {label}
                </dt>
                <dd className="mt-0.5 text-[11.5px] font-medium text-ink">{value}</dd>
              </div>
            ))}
          </dl>

          <div>
            <p className="nf-eyebrow">Source anchor</p>
            <p className="mt-1 flex items-center gap-1.5 text-[11.5px] text-muted">
              <Icon name="file-text" className="h-3.5 w-3.5 text-subtle" />
              {requirement.source}
            </p>
          </div>

          <div>
            <p className="nf-eyebrow">Acceptance criteria</p>
            <p className="mt-1 text-[11.5px] leading-relaxed text-muted">
              {requirement.acceptance}
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <FormField label="Requirement statement">
            <textarea
              value={draft.title}
              onChange={(event) =>
                setDraft({ ...draft, title: event.target.value })
              }
              rows={2}
              className="w-full resize-none rounded-lg border border-line bg-elevated/60 px-3 py-2 text-[12px] text-ink outline-none transition-colors focus:border-brand/60"
            />
          </FormField>

          <div className="grid grid-cols-2 gap-2">
            <FormField label="Type">
              <select
                value={draft.type}
                onChange={(event) =>
                  setDraft({ ...draft, type: event.target.value as RequirementType })
                }
                className="h-9 w-full rounded-lg border border-line bg-elevated/60 px-2.5 text-[12px] text-ink outline-none focus:border-brand/60"
              >
                {["Functional", "Non-Functional", "Constraint", "Business"].map(
                  (type) => (
                    <option key={type}>{type}</option>
                  ),
                )}
              </select>
            </FormField>
            <FormField label="Priority">
              <select
                value={draft.priority}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    priority: event.target.value as RequirementPriority,
                  })
                }
                className="h-9 w-full rounded-lg border border-line bg-elevated/60 px-2.5 text-[12px] text-ink outline-none focus:border-brand/60"
              >
                {["High", "Medium", "Low"].map((priority) => (
                  <option key={priority}>{priority}</option>
                ))}
              </select>
            </FormField>
            <FormField label="Status">
              <select
                value={draft.status}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    status: event.target.value as RequirementStatus,
                  })
                }
                className="h-9 w-full rounded-lg border border-line bg-elevated/60 px-2.5 text-[12px] text-ink outline-none focus:border-brand/60"
              >
                {["Approved", "In Review", "Open", "With Conflicts"].map((status) => (
                  <option key={status}>{status}</option>
                ))}
              </select>
            </FormField>
            <FormField label="Assignee">
              <select
                value={draft.assignee}
                onChange={(event) =>
                  setDraft({ ...draft, assignee: event.target.value })
                }
                className="h-9 w-full rounded-lg border border-line bg-elevated/60 px-2.5 text-[12px] text-ink outline-none focus:border-brand/60"
              >
                {assignees.map((person) => (
                  <option key={person.initials} value={person.initials}>
                    {person.name} ({person.initials})
                  </option>
                ))}
              </select>
            </FormField>
          </div>

          <FormField label="Acceptance criteria">
            <textarea
              value={draft.acceptance}
              onChange={(event) =>
                setDraft({ ...draft, acceptance: event.target.value })
              }
              rows={3}
              className="w-full resize-none rounded-lg border border-line bg-elevated/60 px-3 py-2 text-[11.5px] leading-relaxed text-ink outline-none transition-colors focus:border-brand/60"
            />
          </FormField>
        </div>
      )}
    </Dialog>
  );
}

function FormField({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-[10px] font-medium uppercase tracking-[0.08em] text-subtle">
        {label}
      </span>
      {children}
    </label>
  );
}

function kindForFile(name: string): ArtifactKind {
  const extension = name.split(".").pop()?.toLowerCase() ?? "";
  if (extension === "pdf") return "pdf";
  if (extension === "md" || extension === "markdown") return "md";
  if (extension === "xlsx" || extension === "xls") return "xlsx";
  return "docx";
}

function formatSize(bytes: number) {
  if (bytes < 1024 * 100) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  const mb = bytes / (1024 * 1024);
  return `${mb.toFixed(mb >= 10 ? 1 : 2)} MB`;
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function csvCell(value: string) {
  return `"${value.replace(/"/g, '""')}"`;
}

function exportRequirementsCsv(requirements: Requirement[], filename: string) {
  const header = "ID,Requirement,Type,Priority,Status,Assignee,Source\n";
  const body = requirements
    .map((requirement) =>
      [
        requirement.id,
        requirement.title,
        requirement.type,
        requirement.priority,
        requirement.status,
        requirement.assignee,
        requirement.source,
      ]
        .map(csvCell)
        .join(","),
    )
    .join("\n");
  saveFile(filename, `\ufeff${header}${body}`, "text/csv;charset=utf-8");
}

function saveFile(name: string, content: string, type = "text/plain;charset=utf-8") {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = name;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}
