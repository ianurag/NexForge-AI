"use client";

import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/workflows/dialog";
import {
  AdminEmpty,
  AdminPanel,
  FieldGrid,
  SeverityPill,
  StatusPill,
  SubTabs,
} from "../ui/admin-ui";
import { ManagementTable, type Column } from "../ui/management-table";
import { useAdminConfig } from "../config/store";
import type {
  AgentExecutionLog,
  ApiLog,
  AuditEntry,
  DeploymentLog,
  IntegrationLog,
  SecurityEvent,
} from "../config/types";

type SubTab = "audit" | "agents" | "api" | "security" | "integrations" | "deployments";

const subTabs: { id: SubTab; label: string }[] = [
  { id: "audit", label: "Audit Trail" },
  { id: "agents", label: "Agent Execution Logs" },
  { id: "api", label: "API Logs" },
  { id: "security", label: "Security Events" },
  { id: "integrations", label: "Integration Logs" },
  { id: "deployments", label: "Deployment Logs" },
];

/**
 * Redacts anything that looks like a secret before it is rendered or exported.
 * Audit payloads are untrusted and may contain pasted configuration.
 */
function unwrapNested(value: unknown): unknown {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).map(([key, entry]) => {
        if (typeof entry === "string" && entry.trim().startsWith("{")) {
          try {
            return [key, JSON.parse(entry)];
          } catch {
            return [key, entry];
          }
        }
        return [key, entry];
      }),
    );
  }
  return value;
}

function redact(value: unknown): string {
  const json = JSON.stringify(unwrapNested(value), null, 2) ?? "";
  return json
    .replace(/("?(?:password|secret|token|api[_-]?key|credential|authorization)"?\s*:\s*)"[^"]*"/gi, '$1"[REDACTED]"')
    .replace(/vault:\/\/[^\s"]+/g, "vault://[REDACTED]")
    .replace(/(Bearer\s+)[A-Za-z0-9._-]+/g, "$1[REDACTED]")
    .replace(/(sk|pk|ghp|xox[bap])_[A-Za-z0-9]{8,}/g, "[REDACTED]");
}

export function AuditTab() {
  const { config, audit } = useAdminConfig();
  const [tab, setTab] = useState<SubTab>("audit");
  const [severity, setSeverity] = useState("all");
  const [result, setResult] = useState("all");
  const [actorType, setActorType] = useState("all");
  const [range, setRange] = useState("30");
  const [entry, setEntry] = useState<AuditEntry | null>(null);
  const [execution, setExecution] = useState<AgentExecutionLog | null>(null);
  const [security, setSecurity] = useState<SecurityEvent | null>(null);

  const filteredAudit = useMemo(
    () =>
      config.audit.filter((row) => {
        if (result !== "all" && row.result !== result) return false;
        if (actorType !== "all" && row.actorType !== actorType) return false;
        return true;
      }),
    [config.audit, result, actorType],
  );

  const filteredSecurity = useMemo(
    () => config.securityEvents.filter((row) => severity === "all" || row.severity === severity),
    [config.securityEvents, severity],
  );

  const auditColumns: Column<AuditEntry>[] = [
    {
      key: "event",
      label: "Event",
      width: "26%",
      render: (row) => (
        <span className="min-w-0">
          <span className="block truncate text-[10.5px] font-medium text-ink">{row.action}</span>
          <span className="block truncate font-mono text-[8.5px] text-subtle">{row.id}</span>
        </span>
      ),
      sortValue: (row) => row.action,
      searchValue: (row) => `${row.action} ${row.id} ${row.resourceId} ${row.actor}`,
    },
    {
      key: "actor",
      label: "Performed by",
      width: "16%",
      render: (row) => (
        <span className="min-w-0">
          <span className="block truncate text-[10px] text-ink">{row.actor}</span>
          <span className="block text-[8.5px] text-subtle">{row.actorType}</span>
        </span>
      ),
      sortValue: (row) => row.actor,
      searchValue: (row) => `${row.actor} ${row.actorType}`,
      hideBelow: "md",
    },
    {
      key: "resource",
      label: "Resource",
      width: "20%",
      render: (row) => (
        <span className="min-w-0">
          <span className="block truncate text-[10px] text-muted">{row.resourceId}</span>
          <span className="block truncate text-[8.5px] text-subtle">{row.resourceType}</span>
        </span>
      ),
      hideBelow: "lg",
    },
    {
      key: "origin",
      label: "Origin",
      width: "16%",
      render: (row) => <span className="truncate text-[9px] text-subtle">{row.origin}</span>,
      hideBelow: "xl",
    },
    {
      key: "result",
      label: "Result",
      width: "10%",
      render: (row) => <StatusPill status={row.result} />,
      sortValue: (row) => row.result,
      searchValue: (row) => row.result,
    },
    {
      key: "time",
      label: "Timestamp",
      width: "12%",
      align: "right",
      render: (row) => <span className="text-[9px] text-subtle">{row.timestamp}</span>,
      sortValue: (row) => row.timestamp,
      hideBelow: "md",
    },
  ];

  const executionColumns: Column<AgentExecutionLog>[] = [
    { key: "id", label: "Execution", width: "12%", render: (row) => <span className="font-mono text-[9.5px] font-medium text-ink">{row.id}</span>, sortValue: (row) => row.id, searchValue: (row) => `${row.id} ${row.workflowRunId}` },
    { key: "agent", label: "Agent", width: "22%", render: (row) => <span className="min-w-0"><span className="block truncate text-[10px] text-ink">{config.agents.find((a) => a.id === row.agentId)?.name ?? row.agentId}</span><span className="block truncate font-mono text-[8.5px] text-subtle">{row.model}</span></span>, sortValue: (row) => row.agentId, searchValue: (row) => `${row.agentId} ${row.model}` },
    { key: "tokens", label: "Tokens", width: "12%", align: "right", render: (row) => <span className="tnum">{((row.inputTokens + row.outputTokens) / 1000).toFixed(1)}k</span>, sortValue: (row) => row.inputTokens + row.outputTokens, hideBelow: "md" },
    { key: "cost", label: "Cost", width: "9%", align: "right", render: (row) => <span className="tnum">${row.costUsd.toFixed(2)}</span>, sortValue: (row) => row.costUsd, hideBelow: "lg" },
    { key: "duration", label: "Duration", width: "10%", align: "right", render: (row) => <span className="tnum">{(row.durationMs / 1000).toFixed(0)}s</span>, sortValue: (row) => row.durationMs, hideBelow: "lg" },
    { key: "guardrail", label: "Guardrails", width: "12%", render: (row) => <StatusPill status={row.guardrailResult} />, sortValue: (row) => row.guardrailResult, searchValue: (row) => row.guardrailResult, hideBelow: "md" },
    { key: "status", label: "Status", width: "10%", render: (row) => <StatusPill status={row.status} />, sortValue: (row) => row.status, searchValue: (row) => row.status },
  ];

  const apiColumns: Column<ApiLog>[] = [
    { key: "time", label: "Time", width: "16%", render: (row) => <span className="text-[9px] text-subtle">{row.timestamp}</span>, sortValue: (row) => row.timestamp },
    { key: "method", label: "Method", width: "9%", render: (row) => <span className="font-mono text-[9px] font-medium text-brand">{row.method}</span>, sortValue: (row) => row.method, searchValue: (row) => row.method },
    { key: "path", label: "Path", width: "32%", render: (row) => <span className="truncate font-mono text-[9px]">{row.path}</span>, searchValue: (row) => row.path },
    { key: "status", label: "Status", width: "9%", align: "right", render: (row) => <span className={cn("tnum", row.status >= 400 ? "text-danger" : "text-success")}>{row.status}</span>, sortValue: (row) => row.status, hideBelow: "md" },
    { key: "latency", label: "Latency", width: "10%", align: "right", render: (row) => <span className="tnum">{row.latencyMs}ms</span>, sortValue: (row) => row.latencyMs, hideBelow: "lg" },
    { key: "actor", label: "Actor", width: "18%", render: (row) => <span className="truncate text-[9px]">{row.actor}</span>, hideBelow: "xl" },
  ];

  const securityColumns: Column<SecurityEvent>[] = [
    { key: "id", label: "Event", width: "11%", render: (row) => <span className="font-mono text-[9.5px] font-medium text-ink">{row.id}</span>, sortValue: (row) => row.id, searchValue: (row) => `${row.id} ${row.type}` },
    { key: "type", label: "Type", width: "26%", render: (row) => <span className="min-w-0"><span className="block truncate text-[10px] text-ink">{row.type}</span><span className="block truncate text-[8.5px] text-subtle">{row.resource}</span></span>, sortValue: (row) => row.type, searchValue: (row) => `${row.type} ${row.resource}` },
    { key: "severity", label: "Severity", width: "10%", render: (row) => <SeverityPill severity={row.severity} />, sortValue: (row) => row.severity, searchValue: (row) => row.severity },
    { key: "action", label: "Action taken", width: "20%", render: (row) => <span className="truncate text-[9.5px]">{row.actionTaken}</span>, hideBelow: "lg" },
    { key: "owner", label: "Owner", width: "12%", render: (row) => <span className="truncate text-[9.5px]">{row.owner}</span>, hideBelow: "md" },
    { key: "resolution", label: "Resolution", width: "11%", render: (row) => <StatusPill status={row.resolution} />, sortValue: (row) => row.resolution, searchValue: (row) => row.resolution },
    { key: "time", label: "Detected", width: "12%", align: "right", render: (row) => <span className="text-[9px] text-subtle">{row.detectedAt}</span>, hideBelow: "xl" },
  ];

  const integrationColumns: Column<IntegrationLog>[] = [
    { key: "id", label: "ID", width: "10%", render: (row) => <span className="font-mono text-[9.5px]">{row.id}</span>, searchValue: (row) => row.id },
    { key: "integration", label: "Integration", width: "20%", render: (row) => config.integrations.find((i) => i.id === row.integrationId)?.name ?? row.integrationId, hideBelow: "md" },
    { key: "operation", label: "Operation", width: "26%", render: (row) => <span className="truncate text-[10px]">{row.operation}</span>, searchValue: (row) => row.operation },
    { key: "detail", label: "Detail", width: "24%", render: (row) => <span className="truncate text-[9px] text-subtle">{row.detail}</span>, hideBelow: "lg" },
    { key: "status", label: "Status", width: "10%", render: (row) => <StatusPill status={row.status} />, sortValue: (row) => row.status },
    { key: "time", label: "When", width: "10%", align: "right", render: (row) => <span className="text-[9px] text-subtle">{row.timestamp}</span>, hideBelow: "xl" },
  ];

  const deploymentColumns: Column<DeploymentLog>[] = [
    { key: "id", label: "ID", width: "10%", render: (row) => <span className="font-mono text-[9.5px]">{row.id}</span>, searchValue: (row) => row.id },
    { key: "release", label: "Release", width: "11%", render: (row) => <span className="font-mono text-[9.5px] font-medium text-ink">{row.release}</span>, sortValue: (row) => row.release },
    { key: "env", label: "Environment", width: "14%", render: (row) => config.environments.find((e) => e.id === row.environmentId)?.name ?? row.environmentId, hideBelow: "md" },
    { key: "stage", label: "Stage", width: "16%", render: (row) => <span className="truncate text-[10px]">{row.stage}</span>, hideBelow: "lg" },
    { key: "detail", label: "Detail", width: "26%", render: (row) => <span className="truncate text-[9px] text-subtle">{row.detail}</span>, hideBelow: "xl" },
    { key: "status", label: "Status", width: "10%", render: (row) => <StatusPill status={row.status} />, sortValue: (row) => row.status },
  ];

  function download(name: string, content: string) {
    const blob = new Blob([content], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = name;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    audit({
      action: "Log export",
      resourceType: "Log",
      resourceId: name,
      origin: "Admin · Audit & Logs",
    });
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">
            Audit & Logs
          </h2>
          <p className="mt-0.5 text-[11.5px] text-muted">
            Append-only audit trail plus operational logs. Secrets are redacted before display.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <Button
            size="sm"
            onClick={() =>
              download(
                "nexforge-audit-trail.csv",
                [
                  "ID,Timestamp,Actor,Actor Type,Action,Resource,Resource ID,Result,Correlation",
                  ...filteredAudit.map((row) =>
                    [
                      row.id,
                      row.timestamp,
                      row.actor,
                      row.actorType,
                      row.action,
                      row.resourceType,
                      row.resourceId,
                      row.result,
                      row.correlationId,
                    ]
                      .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
                      .join(","),
                  ),
                ].join("\n"),
              )
            }
          >
            <Icon name="download" className="h-3.5 w-3.5" />
            Export CSV
          </Button>
          <Button
            size="sm"
            onClick={() =>
              download(
                "nexforge-audit-trail.json",
                redact(filteredAudit.slice(0, 200)),
              )
            }
          >
            <Icon name="save" className="h-3.5 w-3.5" />
            Export JSON
          </Button>
        </div>
      </div>

      <div className="nf-card overflow-hidden">
        <SubTabs
          ariaLabel="Audit sections"
          tabs={subTabs.map((item) => ({
            ...item,
            count:
              item.id === "audit"
                ? config.audit.length
                : item.id === "agents"
                  ? config.agentExecutions.length
                  : item.id === "api"
                    ? config.apiLogs.length
                    : item.id === "security"
                      ? config.securityEvents.length
                      : item.id === "integrations"
                        ? config.integrationLogs.length
                        : config.deploymentLogs.length,
          }))}
          active={tab}
          onChange={setTab}
          className="px-3 pt-1"
        />

        <div className="flex flex-wrap items-center gap-1.5 px-3 py-2">
          <select
            value={range}
            onChange={(event) => setRange(event.target.value)}
            aria-label="Date range"
            className="h-7 rounded-lg border border-line bg-elevated/60 px-2 text-[10px] text-muted outline-none focus:border-brand/60"
          >
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
          </select>
          <select
            value={result}
            onChange={(event) => setResult(event.target.value)}
            aria-label="Result filter"
            className="h-7 rounded-lg border border-line bg-elevated/60 px-2 text-[10px] text-muted outline-none focus:border-brand/60"
          >
            <option value="all">All results</option>
            <option value="success">Success</option>
            <option value="denied">Denied</option>
            <option value="error">Error</option>
          </select>
          <select
            value={actorType}
            onChange={(event) => setActorType(event.target.value)}
            aria-label="Actor type filter"
            className="h-7 rounded-lg border border-line bg-elevated/60 px-2 text-[10px] text-muted outline-none focus:border-brand/60"
          >
            <option value="all">All actors</option>
            <option value="User">User</option>
            <option value="Agent">Agent</option>
            <option value="System">System</option>
          </select>
          <select
            value={severity}
            onChange={(event) => setSeverity(event.target.value)}
            aria-label="Severity filter"
            className="h-7 rounded-lg border border-line bg-elevated/60 px-2 text-[10px] text-muted outline-none focus:border-brand/60"
          >
            <option value="all">All severities</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
          <span className="ml-auto text-[9px] text-subtle">
            Retention {config.storage.logRetentionDays} days · append-only
          </span>
        </div>

        {tab === "audit" ? (
          <ManagementTable
            rows={filteredAudit}
            columns={auditColumns}
            searchPlaceholder="Search audit events…"
            initialSort={{ key: "time", direction: "desc" }}
            onRowClick={setEntry}
            actions={[
              { label: "View event", icon: "eye", onClick: setEntry },
              {
                label: "View redacted JSON",
                icon: "code",
                onClick: (row) => setEntry(row),
              },
            ]}
            emptyTitle="No audit events match those filters"
          />
        ) : null}

        {tab === "agents" ? (
          <ManagementTable
            rows={config.agentExecutions}
            columns={executionColumns}
            searchPlaceholder="Search executions by ID, agent or model…"
            onRowClick={setExecution}
            actions={[{ label: "View execution", icon: "eye", onClick: setExecution }]}
          />
        ) : null}

        {tab === "api" ? (
          <ManagementTable
            rows={config.apiLogs}
            columns={apiColumns}
            searchPlaceholder="Search API paths…"
            pageSize={10}
          />
        ) : null}

        {tab === "security" ? (
          <ManagementTable
            rows={filteredSecurity}
            columns={securityColumns}
            searchPlaceholder="Search security events…"
            onRowClick={setSecurity}
            actions={[
              { label: "Investigate", icon: "search", onClick: setSecurity },
            ]}
          />
        ) : null}

        {tab === "integrations" ? (
          <ManagementTable
            rows={config.integrationLogs}
            columns={integrationColumns}
            searchPlaceholder="Search integration logs…"
          />
        ) : null}

        {tab === "deployments" ? (
          <ManagementTable
            rows={config.deploymentLogs}
            columns={deploymentColumns}
            searchPlaceholder="Search deployment logs…"
          />
        ) : null}
      </div>

      <Dialog
        open={Boolean(entry)}
        onClose={() => setEntry(null)}
        title={entry?.action ?? "Audit event"}
        subtitle={entry ? `${entry.id} · ${entry.timestamp}` : undefined}
        width={620}
        footer={
          <>
            <Button size="md" onClick={() => setEntry(null)}>
              Close
            </Button>
            <Button
              size="md"
              onClick={() => {
                if (!entry) return;
                download(
                  `audit-${entry.id}.json`,
                  redact({
                    ...entry,
                    correlationId: entry.correlationId,
                  }),
                );
              }}
            >
              <Icon name="download" className="h-3.5 w-3.5" />
              Export event
            </Button>
          </>
        }
      >
        {entry ? (
          <div className="space-y-3">
            <FieldGrid
              rows={[
                ["Event ID", <span key="id" className="font-mono">{entry.id}</span>],
                ["Actor", `${entry.actor} (${entry.actorType})`],
                ["Result", <StatusPill key="r" status={entry.result} />],
                ["Correlation", <span key="c" className="font-mono text-[9.5px]">{entry.correlationId}</span>],
                ["Resource", `${entry.resourceType} · ${entry.resourceId}`],
                ["Project", entry.project ?? "—"],
                ["Environment", entry.environment ?? "—"],
                ["Origin", entry.origin],
              ]}
            />
            <div>
              <p className="nf-eyebrow">Payload (redacted)</p>
              <pre className="mt-1 max-h-[220px] overflow-auto rounded-lg border border-line bg-base p-2.5 font-mono text-[9.5px] leading-relaxed text-muted">
                {redact({
                  previous: entry.previous ?? null,
                  updated: entry.updated ?? null,
                  resource: { type: entry.resourceType, id: entry.resourceId },
                })}
              </pre>
            </div>
            <p className="text-[9.5px] leading-relaxed text-subtle">
              Audit records are append-only. Sensitive values are redacted server-side before this
              payload is returned.
            </p>
          </div>
        ) : null}
      </Dialog>

      <Dialog
        open={Boolean(execution)}
        onClose={() => setExecution(null)}
        title={execution?.id ?? "Execution"}
        subtitle={execution ? `${execution.workflowRunId} · ${execution.model}` : undefined}
        width={620}
        footer={
          <Button size="md" onClick={() => setExecution(null)}>
            Close
          </Button>
        }
      >
        {execution ? (
          <div className="space-y-3">
            <FieldGrid
              rows={[
                ["Agent", config.agents.find((a) => a.id === execution.agentId)?.name ?? execution.agentId],
                ["Agent version", execution.agentVersion],
                ["Status", <StatusPill key="s" status={execution.status} />],
                ["Guardrails", <StatusPill key="g" status={execution.guardrailResult} />],
                ["Input tokens", execution.inputTokens.toLocaleString()],
                ["Output tokens", execution.outputTokens.toLocaleString()],
                ["Cost", `$${execution.costUsd.toFixed(2)}`],
                ["Duration", `${(execution.durationMs / 1000).toFixed(1)}s`],
                ["Tool invocations", String(execution.toolInvocations)],
                ["Retries", String(execution.retries)],
              ]}
            />
            <div>
              <p className="nf-eyebrow">Input summary</p>
              <p className="mt-1 text-[10.5px] leading-relaxed text-muted">
                {execution.inputSummary}
              </p>
            </div>
            <div>
              <p className="nf-eyebrow">Output summary</p>
              <p className="mt-1 text-[10.5px] leading-relaxed text-muted">
                {execution.outputSummary}
              </p>
            </div>
            {execution.error ? (
              <div className="rounded-lg border border-danger/25 bg-danger-soft px-2.5 py-2">
                <p className="text-[9px] uppercase tracking-wide text-danger">Error</p>
                <p className="mt-0.5 text-[10.5px] text-muted">{execution.error}</p>
              </div>
            ) : null}
          </div>
        ) : null}
      </Dialog>

      <Dialog
        open={Boolean(security)}
        onClose={() => setSecurity(null)}
        title={security?.type ?? "Security event"}
        subtitle={security ? `${security.id} · ${security.detectedAt}` : undefined}
        width={560}
        footer={
          <Button size="md" onClick={() => setSecurity(null)}>
            Close
          </Button>
        }
      >
        {security ? (
          <div className="space-y-3">
            <FieldGrid
              rows={[
                ["Severity", <SeverityPill key="sev" severity={security.severity} />],
                ["Resource", security.resource],
                ["Guardrail", security.guardrailRef],
                ["Source", security.source],
                ["Owner", security.owner],
                ["Resolution", <StatusPill key="res" status={security.resolution} />],
              ]}
            />
            <div className="rounded-lg border border-line bg-elevated/30 px-2.5 py-2">
              <p className="text-[9px] uppercase tracking-wide text-subtle">Action taken</p>
              <p className="mt-0.5 text-[10.5px] text-muted">{security.actionTaken}</p>
            </div>
          </div>
        ) : null}
      </Dialog>
    </div>
  );
}
