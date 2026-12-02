"use client";

import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, TextInput, Select, Toggle, TextArea } from "@/components/projects/wizard/fields";
import {
  AdminPanel,
  FieldGrid,
  ProtectedNote,
  SeverityPill,
  StatusPill,
  SubTabs,
} from "../ui/admin-ui";
import {
  ConfigDrawer,
  ConfirmDialog,
  ManagementTable,
  type Column,
} from "../ui/management-table";
import { useAdminConfig } from "../config/store";
import type {
  ApprovalPolicy,
  DataProtectionPolicy,
  ExecutionPolicy,
  Guardrail,
  QualityGate,
} from "../config/types";

type SubTab =
  | "registry"
  | "execution"
  | "approval"
  | "quality"
  | "protection"
  | "violations";

const subTabs: { id: SubTab; label: string }[] = [
  { id: "registry", label: "Guardrail Registry" },
  { id: "execution", label: "Execution Policies" },
  { id: "approval", label: "Approval Policies" },
  { id: "quality", label: "Quality Gates" },
  { id: "protection", label: "Data Protection" },
  { id: "violations", label: "Violations & Incidents" },
];

const guardrailCategories = [
  "Input Validation",
  "Output Validation",
  "Prompt Injection Protection",
  "Sensitive Data Protection",
  "Behavioural Restrictions",
  "Tool Access Control",
  "Content Validation",
  "Security Validation",
  "Budget Control",
  "Human Approval",
];

const stages = [
  "Before Agent Execution",
  "Before Model Request",
  "Before Tool Execution",
  "After Tool Execution",
  "After Model Response",
  "Before Workflow Handoff",
  "Before Deployment",
];

const failureActions = [
  "Block Execution",
  "Redact Sensitive Content",
  "Request Human Approval",
  "Retry Within Policy",
  "Escalate",
  "Log Warning",
];

export function GuardrailsTab() {
  const { config, update, audit } = useAdminConfig();
  const [tab, setTab] = useState<SubTab>("registry");
  const [guardrailDrawer, setGuardrailDrawer] = useState<Guardrail | null>(null);
  const [policyDrawer, setPolicyDrawer] = useState<ExecutionPolicy | null>(null);
  const [approvalDrawer, setApprovalDrawer] = useState<ApprovalPolicy | null>(null);
  const [gateDrawer, setGateDrawer] = useState<QualityGate | null>(null);
  const [protection, setProtection] = useState<DataProtectionPolicy>(config.dataProtection);
  const [confirm, setConfirm] = useState<{
    title: string;
    detail: string;
    action: () => void;
  } | null>(null);
  const [severityFilter, setSeverityFilter] = useState("all");
  const [simulating, setSimulating] = useState<string | null>(null);

  const agentName = (id: string) => config.agents.find((agent) => agent.id === id)?.name ?? id;

  const guardrails = useMemo(
    () =>
      config.guardrails.filter(
        (row) => severityFilter === "all" || row.severity === severityFilter,
      ),
    [config.guardrails, severityFilter],
  );

  const guardrailColumns: Column<Guardrail>[] = [
    {
      key: "guardrail",
      label: "Guardrail",
      width: "28%",
      render: (row) => (
        <span className="min-w-0">
          <span className="flex items-center gap-1">
            <span className="truncate text-[10.5px] font-medium text-ink">{row.name}</span>
            {row.locked ? <Icon name="lock" className="h-2.5 w-2.5 shrink-0 text-warn" /> : null}
          </span>
          <span className="block truncate text-[9px] text-subtle">{row.category}</span>
        </span>
      ),
      sortValue: (row) => row.name,
      searchValue: (row) => `${row.name} ${row.category} ${row.id}`,
    },
    {
      key: "stage",
      label: "Stage",
      width: "20%",
      render: (row) => <span className="truncate text-[9.5px]">{row.stage}</span>,
      sortValue: (row) => row.stage,
      searchValue: (row) => row.stage,
      hideBelow: "lg",
    },
    {
      key: "action",
      label: "Failure action",
      width: "18%",
      render: (row) => <span className="truncate text-[9.5px]">{row.failureAction}</span>,
      hideBelow: "xl",
    },
    {
      key: "severity",
      label: "Severity",
      width: "10%",
      render: (row) => <SeverityPill severity={row.severity} />,
      sortValue: (row) => ["critical", "high", "medium", "low"].indexOf(row.severity),
      searchValue: (row) => row.severity,
    },
    {
      key: "status",
      label: "Status",
      width: "10%",
      render: (row) => <StatusPill status={row.status} />,
      sortValue: (row) => row.status,
      searchValue: (row) => row.status,
    },
  ];

  const violationColumns: Column<(typeof config.violations)[number]>[] = [
    { key: "id", label: "Incident", width: "11%", render: (row) => <span className="font-mono text-[9.5px] font-medium text-ink">{row.id}</span>, sortValue: (row) => row.id, searchValue: (row) => row.id },
    { key: "agent", label: "Agent / workflow", width: "24%", render: (row) => (<span className="min-w-0"><span className="block truncate text-[10px] text-ink">{agentName(row.agentId)}</span><span className="block truncate text-[9px] text-subtle">{row.workflow}</span></span>), sortValue: (row) => agentName(row.agentId), searchValue: (row) => `${agentName(row.agentId)} ${row.workflow} ${row.project}` },
    { key: "guardrail", label: "Guardrail", width: "18%", render: (row) => <span className="truncate text-[9.5px]">{config.guardrails.find((g) => g.id === row.guardrailId)?.name ?? row.guardrailId}</span>, hideBelow: "lg" },
    { key: "severity", label: "Severity", width: "9%", render: (row) => <SeverityPill severity={row.severity} />, sortValue: (row) => row.severity, searchValue: (row) => row.severity },
    { key: "action", label: "Action taken", width: "16%", render: (row) => <span className="truncate text-[9.5px]">{row.actionTaken}</span>, hideBelow: "md" },
    { key: "resolution", label: "Resolution", width: "11%", render: (row) => <StatusPill status={row.resolution} />, sortValue: (row) => row.resolution, searchValue: (row) => row.resolution },
    { key: "time", label: "When", width: "11%", align: "right", render: (row) => <span className="text-[9px] text-subtle">{row.timestamp}</span>, hideBelow: "xl" },
  ];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">
            Guardrails & Policies
          </h2>
          <p className="mt-0.5 text-[11.5px] text-muted">
            Safety rules, execution limits, approval gates and compliance controls.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <Button
            size="sm"
            onClick={() => {
              const header = "Incident,Agent,Workflow,Project,Guardrail,Severity,Action,Resolution,Timestamp\n";
              const body = config.violations
                .map((row) =>
                  [
                    row.id,
                    agentName(row.agentId),
                    row.workflow,
                    row.project,
                    config.guardrails.find((g) => g.id === row.guardrailId)?.name ?? row.guardrailId,
                    row.severity,
                    row.actionTaken,
                    row.resolution,
                    row.timestamp,
                  ]
                    .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
                    .join(","),
                )
                .join("\n");
              const blob = new Blob([header + body], { type: "text/csv;charset=utf-8" });
              const url = URL.createObjectURL(blob);
              const anchor = document.createElement("a");
              anchor.href = url;
              anchor.download = "nexforge-compliance-report.csv";
              document.body.appendChild(anchor);
              anchor.click();
              anchor.remove();
              URL.revokeObjectURL(url);
              audit({
                action: "Compliance report exported",
                resourceType: "Report",
                resourceId: `${config.violations.length} incidents`,
                origin: "Admin · Guardrails",
              });
            }}
          >
            <Icon name="download" className="h-3.5 w-3.5" />
            Export compliance
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              if (tab === "execution") {
                setPolicyDrawer({ ...config.executionPolicies[0] });
              } else if (tab === "approval") {
                setApprovalDrawer({ ...config.approvalPolicies[0] });
              } else if (tab === "quality") {
                setGateDrawer({ ...config.qualityGates[0] });
              } else {
                setGuardrailDrawer({
                  ...config.guardrails[0],
                  id: `gr-${Date.now()}`,
                  name: "",
                  rules: "",
                  mandatory: false,
                  locked: false,
                  status: "draft",
                  version: "v1.0.0",
                });
              }
            }}
          >
            <Icon name="plus" className="h-3.5 w-3.5" />
            {tab === "execution"
              ? "Create policy"
              : tab === "approval"
                ? "Create approval policy"
                : tab === "quality"
                  ? "Create quality gate"
                  : "Create guardrail"}
          </Button>
        </div>
      </div>

      <div className="nf-card overflow-hidden">
        <SubTabs
          ariaLabel="Guardrail sections"
          tabs={subTabs.map((item) => ({
            ...item,
            count:
              item.id === "registry"
                ? config.guardrails.length
                : item.id === "execution"
                  ? config.executionPolicies.length
                  : item.id === "approval"
                    ? config.approvalPolicies.length
                    : item.id === "quality"
                      ? config.qualityGates.length
                      : item.id === "violations"
                        ? config.violations.length
                        : undefined,
          }))}
          active={tab}
          onChange={setTab}
          className="px-3 pt-1"
        />

        {tab === "registry" ? (
          <ManagementTable
            rows={guardrails}
            columns={guardrailColumns}
            searchPlaceholder="Search guardrails by name or category…"
            filters={[
              {
                value: severityFilter,
                ariaLabel: "Filter by severity",
                onChange: setSeverityFilter,
                options: [
                  { value: "all", label: "All severities" },
                  { value: "critical", label: "Critical" },
                  { value: "high", label: "High" },
                  { value: "medium", label: "Medium" },
                  { value: "low", label: "Low" },
                ],
              },
            ]}
            onRowClick={(row) => setGuardrailDrawer({ ...row })}
            actions={[
              { label: "Configure guardrail", icon: "settings", onClick: (row) => setGuardrailDrawer({ ...row }) },
              {
                label: "Simulate violation",
                icon: "play",
                onClick: (row) => {
                  setSimulating(row.id);
                  window.setTimeout(() => {
                    setSimulating(null);
                    update(
                      "violations",
                      (rows) => [
                        {
                          id: `VIO-${Math.floor(Math.random() * 900 + 1100)}`,
                          agentId: config.agents[0]?.id ?? "agent",
                          workflow: "Simulation run",
                          project: "Customer Portal Revamp",
                          guardrailId: row.id,
                          description: `Simulated violation of ${row.name}`,
                          severity: row.severity,
                          actionTaken: row.failureAction,
                          timestamp: "Just now",
                          resolution: "open",
                        },
                        ...rows,
                      ],
                      {
                        action: "Guardrail violation simulated",
                        resourceType: "Guardrail",
                        resourceId: row.name,
                        origin: "Admin · Guardrails",
                        updated: row.failureAction,
                      },
                    );
                    setTab("violations");
                  }, 1000);
                },
              },
              {
                label: "Disable",
                icon: "lock",
                danger: true,
                hidden: (row) => row.status === "draft" || Boolean(row.locked),
                onClick: (row) =>
                  setConfirm({
                    title: `Disable ${row.name}?`,
                    detail:
                      "Disabling a guardrail removes its runtime checks. Mandatory organisation guardrails cannot be disabled.",
                    action: () =>
                      update(
                        "guardrails",
                        (rows) =>
                          rows.map((item) =>
                            item.id === row.id ? { ...item, status: "draft" } : item,
                          ),
                        {
                          action: "Guardrail disabled",
                          resourceType: "Guardrail",
                          resourceId: row.name,
                          origin: "Admin · Guardrails",
                        },
                      ),
                  }),
              },
              {
                label: "Enable",
                icon: "check-circle",
                hidden: (row) => row.status === "active",
                onClick: (row) =>
                  update(
                    "guardrails",
                    (rows) =>
                      rows.map((item) =>
                        item.id === row.id ? { ...item, status: "active" } : item,
                      ),
                    {
                      action: "Guardrail enabled",
                      resourceType: "Guardrail",
                      resourceId: row.name,
                      origin: "Admin · Guardrails",
                    },
                  ),
              },
            ]}
            toolbarExtra={
              simulating ? (
                <span className="text-[9.5px] text-brand">Simulating…</span>
              ) : null
            }
          />
        ) : null}

        {tab === "execution" ? (
          <div className="grid gap-2 p-3 sm:grid-cols-2 xl:grid-cols-3">
            {config.executionPolicies.map((policy) => (
              <div
                key={policy.id}
                className="flex flex-col rounded-xl border border-line bg-elevated/20 p-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-brand/25 bg-brand-soft text-brand">
                    <Icon name="gauge" className="h-3.5 w-3.5" />
                  </span>
                  <Badge tone="neutral" className="px-1.5 py-[1px] text-[8.5px]">
                    {policy.scope}
                  </Badge>
                </div>
                <p className="mt-2 text-[11px] font-semibold text-ink">{policy.name}</p>
                <dl className="mt-2 grid grid-cols-2 gap-x-2 gap-y-1 text-[9px]">
                  {[
                    ["Tokens", `${(policy.maxTokens / 1000).toFixed(0)}k`],
                    ["Model calls", String(policy.maxModelCalls)],
                    ["Cost", `$${policy.maxCostUsd}`],
                    ["Duration", `${policy.maxDurationMinutes}m`],
                    ["Retries", String(policy.maxRetries)],
                    ["Iterations", String(policy.maxIterations)],
                    ["Agents", String(policy.maxConcurrentAgents)],
                    ["Depth", String(policy.maxDelegationDepth)],
                  ].map(([label, value]) => (
                    <div key={label} className="flex justify-between gap-1">
                      <dt className="text-subtle">{label}</dt>
                      <dd className="text-muted tnum">{value}</dd>
                    </div>
                  ))}
                </dl>
                <button
                  type="button"
                  onClick={() => setPolicyDrawer({ ...policy })}
                  className="mt-2 border-t border-line pt-1.5 text-left text-[9.5px] font-medium text-brand hover:text-brand-strong"
                >
                  Configure policy
                </button>
              </div>
            ))}
          </div>
        ) : null}

        {tab === "approval" ? (
          <div className="space-y-2 p-3">
            {config.approvalPolicies.map((policy) => (
              <div key={policy.id} className="rounded-xl border border-line bg-elevated/20 p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="brand" className="px-1.5 py-[1px] text-[9px]">
                    {policy.gate}
                  </Badge>
                  <p className="text-[11.5px] font-semibold text-ink">{policy.name}</p>
                  {policy.mandatory ? (
                    <Badge tone="warn" className="px-1.5 py-[1px] text-[8.5px]">
                      Mandatory
                    </Badge>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => setApprovalDrawer({ ...policy })}
                    className="ml-auto text-[9.5px] font-medium text-brand hover:text-brand-strong"
                  >
                    Configure
                  </button>
                </div>
                <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                  {[
                    ["Trigger", policy.triggerCondition],
                    ["Approver", `${config.roles.find((r) => r.id === policy.approverRoleId)?.name ?? "—"} · ${policy.assignedApprover}`],
                    ["Approvals", `${policy.minApprovals} required · SLA ${policy.slaHours}h`],
                    ["On rejection", policy.rejectionBehaviour],
                  ].map(([label, value]) => (
                    <div key={label} className="min-w-0">
                      <p className="text-[9px] uppercase tracking-wide text-subtle">{label}</p>
                      <p className="mt-0.5 line-clamp-2 text-[10px] text-muted">{value}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : null}

        {tab === "quality" ? (
          <div className="divide-y divide-line">
            {config.qualityGates.map((gate) => (
              <div key={gate.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded border border-line bg-elevated text-subtle">
                  <Icon name="check" className="h-2.5 w-2.5" />
                </span>
                <span className="min-w-[150px] flex-1">
                  <span className="block truncate text-[10.5px] font-medium text-ink">
                    {gate.name}
                  </span>
                  <span className="block truncate text-[9px] text-subtle">{gate.stage}</span>
                </span>
                <span className="shrink-0 font-mono text-[9.5px] text-muted">
                  {gate.metric} {gate.operator} {gate.threshold}
                </span>
                <Badge
                  tone={gate.blocking ? "danger" : "neutral"}
                  className="shrink-0 px-1.5 py-[1px] text-[8.5px]"
                >
                  {gate.blocking ? "Blocking" : "Advisory"}
                </Badge>
                <button
                  type="button"
                  onClick={() => setGateDrawer({ ...gate })}
                  className="shrink-0 text-[9.5px] font-medium text-brand hover:text-brand-strong"
                >
                  Configure
                </button>
              </div>
            ))}
          </div>
        ) : null}

        {tab === "protection" ? (
          <div className="grid gap-3 p-3 lg:grid-cols-2">
            <AdminPanel icon="shield" title="Sensitive data controls" subtitle="Applied before model and tool calls">
              <div className="space-y-2">
                {[
                  ["sensitiveDataDetection", "Sensitive data detection", "Detect and classify personal and regulated data."],
                  ["piiMasking", "PII masking", "Replace personal identifiers with stable tokens."],
                  ["credentialRedaction", "Credential redaction", "Strip API keys, tokens and private keys."],
                ].map(([key, label, hint]) => (
                  <div key={key} className="rounded-lg border border-line bg-elevated/30 p-2.5">
                    <Toggle
                      compact={false}
                      checked={Boolean(protection[key as keyof DataProtectionPolicy])}
                      onChange={(checked) =>
                        setProtection({ ...protection, [key]: checked })
                      }
                      label={label}
                      hint={hint}
                    />
                  </div>
                ))}
              </div>
            </AdminPanel>

            <AdminPanel icon="database" title="Data boundaries" subtitle="Sources, transfer and retention">
              <div className="space-y-2.5">
                <Field label="Retention period (days)">
                  <TextInput
                    type="number"
                    value={String(protection.retentionDays)}
                    onChange={(event) =>
                      setProtection({
                        ...protection,
                        retentionDays: Number(event.target.value) || 0,
                      })
                    }
                  />
                </Field>
                <Field label="External data transfer">
                  <Select
                    value={protection.externalTransfer}
                    onChange={(value) =>
                      setProtection({
                        ...protection,
                        externalTransfer: value as DataProtectionPolicy["externalTransfer"],
                      })
                    }
                    options={[
                      { value: "blocked", label: "Blocked" },
                      { value: "approval", label: "Requires approval" },
                      { value: "allowed", label: "Allowed" },
                    ]}
                    ariaLabel="External data transfer"
                  />
                </Field>
                <Field label="AI provider data sharing">
                  <Select
                    value={protection.providerDataSharing}
                    onChange={(value) =>
                      setProtection({
                        ...protection,
                        providerDataSharing: value as DataProtectionPolicy["providerDataSharing"],
                      })
                    }
                    options={[
                      { value: "no-training", label: "No training · zero retention" },
                      { value: "standard", label: "Standard provider terms" },
                    ]}
                    ariaLabel="Provider data sharing"
                  />
                </Field>
                <Field label="Restricted file patterns">
                  <TextInput
                    value={protection.restrictedPatterns}
                    onChange={(event) =>
                      setProtection({ ...protection, restrictedPatterns: event.target.value })
                    }
                  />
                </Field>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() =>
                    update("dataProtection", () => protection, {
                      action: "Data protection policy updated",
                      resourceType: "DataProtection",
                      resourceId: "organisation",
                      origin: "Admin · Data Protection",
                    })
                  }
                >
                  <Icon name="save" className="h-3.5 w-3.5" />
                  Save protection policy
                </Button>
              </div>
            </AdminPanel>

            <AdminPanel icon="file-text" title="Allowed sources" className="lg:col-span-2">
              <div className="flex flex-wrap gap-1">
                {config.dataProtection.allowedSources.map((source) => (
                  <span
                    key={source}
                    className="rounded-md border border-success/25 bg-success-soft px-1.5 py-0.5 text-[9.5px] text-success"
                  >
                    {source}
                  </span>
                ))}
                {config.dataProtection.restrictedSources.map((source) => (
                  <span
                    key={source}
                    className="rounded-md border border-danger/25 bg-danger-soft px-1.5 py-0.5 text-[9.5px] text-danger"
                  >
                    {source}
                  </span>
                ))}
              </div>
            </AdminPanel>
          </div>
        ) : null}

        {tab === "violations" ? (
          <ManagementTable
            rows={config.violations}
            columns={violationColumns}
            searchPlaceholder="Search incidents by ID, agent or guardrail…"
            emptyTitle="No guardrail violations"
            actions={[
              {
                label: "Mark resolved",
                icon: "check-circle",
                hidden: (row) => row.resolution === "resolved",
                onClick: (row) =>
                  update(
                    "violations",
                    (rows) =>
                      rows.map((item) =>
                        item.id === row.id ? { ...item, resolution: "resolved" } : item,
                      ),
                    {
                      action: "Violation resolved",
                      resourceType: "Violation",
                      resourceId: row.id,
                      origin: "Admin · Violations",
                    },
                  ),
              },
              {
                label: "Accept risk",
                icon: "shield",
                onClick: (row) =>
                  update(
                    "violations",
                    (rows) =>
                      rows.map((item) =>
                        item.id === row.id ? { ...item, resolution: "accepted" } : item,
                      ),
                    {
                      action: "Risk accepted",
                      resourceType: "Violation",
                      resourceId: row.id,
                      origin: "Admin · Violations",
                    },
                  ),
              },
            ]}
          />
        ) : null}
      </div>

      <ProtectedNote>
        Organisation-level mandatory guardrails (locked) cannot be overridden by agents, projects
        or workflows. Enforcement runs in the policy engine, not in prompts.
      </ProtectedNote>

      {/* ------------------------------ drawers ------------------------------ */}

      {guardrailDrawer ? (
        <ConfigDrawer
          open
          onClose={() => setGuardrailDrawer(null)}
          title={guardrailDrawer.name || "Create guardrail"}
          subtitle={`${guardrailDrawer.id} · v${guardrailDrawer.version}`}
          width={640}
          footer={
            <Button
              variant="primary"
              size="sm"
              disabled={!guardrailDrawer.name.trim()}
              onClick={() => {
                const exists = config.guardrails.some((row) => row.id === guardrailDrawer.id);
                update(
                  "guardrails",
                  (rows) =>
                    exists
                      ? rows.map((row) =>
                          row.id === guardrailDrawer.id ? guardrailDrawer : row,
                        )
                      : [guardrailDrawer, ...rows],
                  {
                    action: exists ? "Guardrail updated" : "Guardrail created",
                    resourceType: "Guardrail",
                    resourceId: guardrailDrawer.name,
                    origin: "Admin · Guardrails",
                  },
                );
                setGuardrailDrawer(null);
              }}
            >
              <Icon name="save" className="h-3.5 w-3.5" />
              Save guardrail
            </Button>
          }
        >
          <div className="space-y-3">
            <div className="grid gap-2.5 sm:grid-cols-2">
              <Field label="Guardrail name" required>
                <TextInput
                  value={guardrailDrawer.name}
                  onChange={(event) =>
                    setGuardrailDrawer({ ...guardrailDrawer, name: event.target.value })
                  }
                />
              </Field>
              <Field label="Category">
                <Select
                  value={guardrailDrawer.category}
                  onChange={(value) =>
                    setGuardrailDrawer({
                      ...guardrailDrawer,
                      category: value as Guardrail["category"],
                    })
                  }
                  options={guardrailCategories.map((item) => ({ value: item, label: item }))}
                  ariaLabel="Guardrail category"
                />
              </Field>
              <Field label="Validation stage">
                <Select
                  value={guardrailDrawer.stage}
                  onChange={(value) =>
                    setGuardrailDrawer({ ...guardrailDrawer, stage: value as Guardrail["stage"] })
                  }
                  options={stages.map((item) => ({ value: item, label: item }))}
                  ariaLabel="Validation stage"
                />
              </Field>
              <Field label="Failure action">
                <Select
                  value={guardrailDrawer.failureAction}
                  onChange={(value) =>
                    setGuardrailDrawer({
                      ...guardrailDrawer,
                      failureAction: value as Guardrail["failureAction"],
                    })
                  }
                  options={failureActions.map((item) => ({ value: item, label: item }))}
                  ariaLabel="Failure action"
                />
              </Field>
              <Field label="Severity">
                <Select
                  value={guardrailDrawer.severity}
                  onChange={(value) =>
                    setGuardrailDrawer({
                      ...guardrailDrawer,
                      severity: value as Guardrail["severity"],
                    })
                  }
                  options={[
                    { value: "critical", label: "Critical" },
                    { value: "high", label: "High" },
                    { value: "medium", label: "Medium" },
                    { value: "low", label: "Low" },
                  ]}
                  ariaLabel="Severity"
                />
              </Field>
              <Field label="Priority">
                <TextInput
                  type="number"
                  value={String(guardrailDrawer.priority)}
                  onChange={(event) =>
                    setGuardrailDrawer({
                      ...guardrailDrawer,
                      priority: Number(event.target.value) || 0,
                    })
                  }
                />
              </Field>
            </div>

            <Field label="Validation rules">
              <TextArea
                rows={3}
                value={guardrailDrawer.rules}
                onChange={(event) =>
                  setGuardrailDrawer({ ...guardrailDrawer, rules: event.target.value })
                }
              />
            </Field>

            <Field label="Validator reference">
              <TextInput
                value={guardrailDrawer.validatorRef}
                onChange={(event) =>
                  setGuardrailDrawer({ ...guardrailDrawer, validatorRef: event.target.value })
                }
              />
            </Field>

            <div className="rounded-lg border border-line bg-elevated/30 p-2.5">
              <Toggle
                compact={false}
                checked={guardrailDrawer.mandatory}
                onChange={(checked) =>
                  setGuardrailDrawer({ ...guardrailDrawer, mandatory: checked })
                }
                label="Mandatory organisation policy"
                hint="Mandatory guardrails cannot be disabled by projects or agents."
              />
            </div>

            {guardrailDrawer.locked ? (
              <ProtectedNote>
                This guardrail is locked by organisation policy. Name, category and the
                mandatory flag cannot be reduced.
              </ProtectedNote>
            ) : null}
          </div>
        </ConfigDrawer>
      ) : null}

      {policyDrawer ? (
        <ConfigDrawer
          open
          onClose={() => setPolicyDrawer(null)}
          title={policyDrawer.name}
          subtitle="Execution limits and permitted resources"
          width={640}
          footer={
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                update(
                  "executionPolicies",
                  (rows) =>
                    rows.map((row) => (row.id === policyDrawer.id ? policyDrawer : row)),
                  {
                    action: "Execution policy updated",
                    resourceType: "ExecutionPolicy",
                    resourceId: policyDrawer.name,
                    origin: "Admin · Execution Policies",
                  },
                );
                setPolicyDrawer(null);
              }}
            >
              <Icon name="save" className="h-3.5 w-3.5" />
              Save policy
            </Button>
          }
        >
          <div className="grid gap-2.5 sm:grid-cols-2">
            {[
              ["maxTokens", "Maximum tokens"],
              ["maxModelCalls", "Maximum model calls"],
              ["maxCostUsd", "Maximum cost (USD)"],
              ["maxDurationMinutes", "Maximum duration (min)"],
              ["maxRetries", "Maximum retries"],
              ["maxIterations", "Maximum iterations"],
              ["maxConcurrentAgents", "Maximum concurrent agents"],
              ["maxDelegationDepth", "Maximum delegation depth"],
            ].map(([key, label]) => (
              <Field key={key} label={label}>
                <TextInput
                  type="number"
                  value={String(policyDrawer[key as keyof ExecutionPolicy])}
                  onChange={(event) =>
                    setPolicyDrawer({
                      ...policyDrawer,
                      [key]: Number(event.target.value) || 0,
                    })
                  }
                />
              </Field>
            ))}
            <Field label="Failure strategy" className="sm:col-span-2">
              <TextInput
                value={policyDrawer.failureStrategy}
                onChange={(event) =>
                  setPolicyDrawer({ ...policyDrawer, failureStrategy: event.target.value })
                }
              />
            </Field>
            <Field label="Escalation recipient" className="sm:col-span-2">
              <TextInput
                value={policyDrawer.escalationRecipient}
                onChange={(event) =>
                  setPolicyDrawer({ ...policyDrawer, escalationRecipient: event.target.value })
                }
              />
            </Field>
            <Field label="Allowed network domains" className="sm:col-span-2">
              <TextInput
                value={policyDrawer.allowedDomains.join(", ")}
                onChange={(event) =>
                  setPolicyDrawer({
                    ...policyDrawer,
                    allowedDomains: event.target.value
                      .split(",")
                      .map((item) => item.trim())
                      .filter(Boolean),
                  })
                }
              />
            </Field>
          </div>
          <div className="mt-3 rounded-lg border border-line bg-elevated/30 p-2.5">
            <Toggle
              compact={false}
              checked={policyDrawer.sandboxRequired}
              onChange={(checked) =>
                setPolicyDrawer({ ...policyDrawer, sandboxRequired: checked })
              }
              label="Sandbox required"
              hint="Every tool call runs in an isolated container."
            />
          </div>
        </ConfigDrawer>
      ) : null}

      {approvalDrawer ? (
        <ConfigDrawer
          open
          onClose={() => setApprovalDrawer(null)}
          title={approvalDrawer.name}
          subtitle={`${approvalDrawer.gate} · ${approvalDrawer.environment}`}
          width={560}
          footer={
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                update(
                  "approvalPolicies",
                  (rows) =>
                    rows.map((row) => (row.id === approvalDrawer.id ? approvalDrawer : row)),
                  {
                    action: "Approval policy updated",
                    resourceType: "ApprovalPolicy",
                    resourceId: approvalDrawer.name,
                    origin: "Admin · Approval Policies",
                  },
                );
                setApprovalDrawer(null);
              }}
            >
              <Icon name="save" className="h-3.5 w-3.5" />
              Save policy
            </Button>
          }
        >
          <div className="grid gap-2.5 sm:grid-cols-2">
            <Field label="Policy name" className="sm:col-span-2">
              <TextInput
                value={approvalDrawer.name}
                onChange={(event) =>
                  setApprovalDrawer({ ...approvalDrawer, name: event.target.value })
                }
              />
            </Field>
            <Field label="Trigger condition" className="sm:col-span-2">
              <TextInput
                value={approvalDrawer.triggerCondition}
                onChange={(event) =>
                  setApprovalDrawer({ ...approvalDrawer, triggerCondition: event.target.value })
                }
              />
            </Field>
            <Field label="Approver role">
              <Select
                value={approvalDrawer.approverRoleId}
                onChange={(value) =>
                  setApprovalDrawer({ ...approvalDrawer, approverRoleId: value })
                }
                options={config.roles.map((role) => ({ value: role.id, label: role.name }))}
                ariaLabel="Approver role"
              />
            </Field>
            <Field label="Minimum approvals">
              <TextInput
                type="number"
                value={String(approvalDrawer.minApprovals)}
                onChange={(event) =>
                  setApprovalDrawer({
                    ...approvalDrawer,
                    minApprovals: Number(event.target.value) || 1,
                  })
                }
              />
            </Field>
            <Field label="SLA (hours)">
              <TextInput
                type="number"
                value={String(approvalDrawer.slaHours)}
                onChange={(event) =>
                  setApprovalDrawer({
                    ...approvalDrawer,
                    slaHours: Number(event.target.value) || 1,
                  })
                }
              />
            </Field>
            <Field label="Approval expiry (hours)">
              <TextInput
                type="number"
                value={String(approvalDrawer.expiryHours)}
                onChange={(event) =>
                  setApprovalDrawer({
                    ...approvalDrawer,
                    expiryHours: Number(event.target.value) || 1,
                  })
                }
              />
            </Field>
            <Field label="Rejection behaviour" className="sm:col-span-2">
              <TextInput
                value={approvalDrawer.rejectionBehaviour}
                onChange={(event) =>
                  setApprovalDrawer({
                    ...approvalDrawer,
                    rejectionBehaviour: event.target.value,
                  })
                }
              />
            </Field>
          </div>
          {approvalDrawer.mandatory ? (
            <div className="mt-3">
              <ProtectedNote>
                G3 and G4 gates are protected. They can be tuned but not removed or downgraded.
              </ProtectedNote>
            </div>
          ) : null}
        </ConfigDrawer>
      ) : null}

      {gateDrawer ? (
        <ConfigDrawer
          open
          onClose={() => setGateDrawer(null)}
          title={gateDrawer.name}
          subtitle={`${gateDrawer.category} · ${gateDrawer.stage}`}
          width={520}
          footer={
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                update(
                  "qualityGates",
                  (rows) => rows.map((row) => (row.id === gateDrawer.id ? gateDrawer : row)),
                  {
                    action: "Quality gate updated",
                    resourceType: "QualityGate",
                    resourceId: gateDrawer.name,
                    origin: "Admin · Quality Gates",
                  },
                );
                setGateDrawer(null);
              }}
            >
              <Icon name="save" className="h-3.5 w-3.5" />
              Save gate
            </Button>
          }
        >
          <div className="grid gap-2.5 sm:grid-cols-2">
            <Field label="Gate name" className="sm:col-span-2">
              <TextInput
                value={gateDrawer.name}
                onChange={(event) => setGateDrawer({ ...gateDrawer, name: event.target.value })}
              />
            </Field>
            <Field label="Metric">
              <TextInput
                value={gateDrawer.metric}
                onChange={(event) => setGateDrawer({ ...gateDrawer, metric: event.target.value })}
              />
            </Field>
            <Field label="Operator">
              <Select
                value={gateDrawer.operator}
                onChange={(value) =>
                  setGateDrawer({ ...gateDrawer, operator: value as QualityGate["operator"] })
                }
                options={[">=", "<=", "==", ">", "<"].map((item) => ({ value: item, label: item }))}
                ariaLabel="Operator"
              />
            </Field>
            <Field label="Threshold">
              <TextInput
                value={gateDrawer.threshold}
                onChange={(event) =>
                  setGateDrawer({ ...gateDrawer, threshold: event.target.value })
                }
              />
            </Field>
            <Field label="Environment">
              <TextInput
                value={gateDrawer.environment}
                onChange={(event) =>
                  setGateDrawer({ ...gateDrawer, environment: event.target.value })
                }
              />
            </Field>
            <Field label="Required evidence" className="sm:col-span-2">
              <TextInput
                value={gateDrawer.evidence}
                onChange={(event) => setGateDrawer({ ...gateDrawer, evidence: event.target.value })}
              />
            </Field>
          </div>
          <div className="mt-3 rounded-lg border border-line bg-elevated/30 p-2.5">
            <Toggle
              compact={false}
              checked={gateDrawer.blocking}
              onChange={(checked) => setGateDrawer({ ...gateDrawer, blocking: checked })}
              label="Blocking gate"
              hint="A blocking gate stops promotion when the threshold is breached."
            />
          </div>
        </ConfigDrawer>
      ) : null}

      <ConfirmDialog
        open={Boolean(confirm)}
        onClose={() => setConfirm(null)}
        onConfirm={() => {
          confirm?.action();
          setConfirm(null);
        }}
        title={confirm?.title ?? "Confirm"}
        detail={confirm?.detail ?? ""}
        confirmLabel="Confirm"
        danger
      />
    </div>
  );
}
