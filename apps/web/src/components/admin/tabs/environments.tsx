"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, TextInput, Select, Toggle } from "@/components/projects/wizard/fields";
import {
  AdminPanel,
  FieldGrid,
  ProtectedNote,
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
  BuildRunner,
  DeploymentTemplate,
  DomainRecord,
  EnvironmentRecord,
  EnvVariable,
} from "../config/types";

type SubTab = "environments" | "templates" | "runners" | "variables" | "domains" | "infrastructure";

const subTabs: { id: SubTab; label: string }[] = [
  { id: "environments", label: "Environments" },
  { id: "templates", label: "Deployment Templates" },
  { id: "runners", label: "Build Runners" },
  { id: "variables", label: "Environment Variables" },
  { id: "domains", label: "Domains & URLs" },
  { id: "infrastructure", label: "Infrastructure" },
];

export function EnvironmentsTab() {
  const { config, update, audit } = useAdminConfig();
  const [tab, setTab] = useState<SubTab>("environments");
  const [envDrawer, setEnvDrawer] = useState<EnvironmentRecord | null>(null);
  const [templateDrawer, setTemplateDrawer] = useState<DeploymentTemplate | null>(null);
  const [runnerDrawer, setRunnerDrawer] = useState<BuildRunner | null>(null);
  const [varDrawer, setVarDrawer] = useState<EnvVariable | null>(null);
  const [domainDrawer, setDomainDrawer] = useState<DomainRecord | null>(null);
  const [confirm, setConfirm] = useState<{
    title: string;
    detail: string;
    action: () => void;
  } | null>(null);
  const [checking, setChecking] = useState<string | null>(null);

  const envName = (id: string) => config.environments.find((row) => row.id === id)?.name ?? "—";

  const envColumns: Column<EnvironmentRecord>[] = [
    {
      key: "env",
      label: "Environment",
      width: "22%",
      render: (row) => (
        <span className="min-w-0">
          <span className="flex items-center gap-1">
            <span className="truncate text-[10.5px] font-medium text-ink">{row.name}</span>
            {row.protected ? (
              <Icon name="shield-check" className="h-2.5 w-2.5 shrink-0 text-brand" />
            ) : null}
          </span>
          <span className="block truncate text-[9px] uppercase tracking-wide text-subtle">
            {row.type}
          </span>
        </span>
      ),
      sortValue: (row) => row.name,
      searchValue: (row) => `${row.name} ${row.type} ${row.provider}`,
    },
    {
      key: "provider",
      label: "Provider",
      width: "16%",
      render: (row) => <span className="truncate text-[9.5px]">{row.provider}</span>,
      sortValue: (row) => row.provider,
      hideBelow: "md",
    },
    {
      key: "region",
      label: "Region",
      width: "16%",
      render: (row) => (
        <span className="truncate font-mono text-[9px]">{row.region}</span>
      ),
      hideBelow: "lg",
    },
    {
      key: "url",
      label: "Base URL",
      width: "20%",
      render: (row) => (
        <span className="truncate font-mono text-[9px] text-subtle">{row.baseUrl}</span>
      ),
      hideBelow: "xl",
    },
    {
      key: "status",
      label: "Status",
      width: "11%",
      render: (row) => <StatusPill status={row.status} />,
      sortValue: (row) => row.status,
      searchValue: (row) => row.status,
    },
  ];

  const runnerColumns: Column<BuildRunner>[] = [
    { key: "runner", label: "Runner", width: "24%", render: (row) => (<span><span className="block truncate text-[10.5px] font-medium text-ink">{row.name}</span><span className="block truncate text-[9px] text-subtle">{row.type}</span></span>), sortValue: (row) => row.name, searchValue: (row) => `${row.name} ${row.type} ${row.os}` },
    { key: "location", label: "Location", width: "14%", render: (row) => <span className="truncate font-mono text-[9px]">{row.location}</span>, hideBelow: "md" },
    { key: "spec", label: "Spec", width: "16%", render: (row) => <span className="truncate text-[9.5px]">{row.cpu} vCPU · {row.memoryGb} GB</span>, hideBelow: "lg" },
    { key: "jobs", label: "Jobs", width: "8%", align: "right", render: (row) => <span className="tnum">{row.maxConcurrentJobs}</span>, sortValue: (row) => row.maxConcurrentJobs, hideBelow: "lg" },
    { key: "network", label: "Network", width: "18%", render: (row) => <span className="truncate text-[9px]">{row.networkPolicy}</span>, hideBelow: "xl" },
    { key: "health", label: "Health", width: "10%", render: (row) => <StatusPill status={row.health} />, sortValue: (row) => row.health, searchValue: (row) => row.health },
  ];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">
            Environments
          </h2>
          <p className="mt-0.5 text-[11.5px] text-muted">
            Environment inventory, deployment templates, runners, variables and domains.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <Button
            size="sm"
            onClick={() =>
              audit({
                action: "Infrastructure validation requested",
                resourceType: "Environment",
                resourceId: "organisation",
                origin: "Admin · Environments",
                updated: "Queued · no changes applied",
              })
            }
          >
            <Icon name="shield-check" className="h-3.5 w-3.5" />
            Validate
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              if (tab === "templates") {
                setTemplateDrawer({
                  ...config.deploymentTemplates[0],
                  id: `dt-${Date.now()}`,
                  name: "",
                });
              } else if (tab === "runners") {
                setRunnerDrawer({
                  ...config.buildRunners[0],
                  id: `runner-${Date.now()}`,
                  name: "",
                });
              } else {
                setEnvDrawer({
                  ...config.environments[0],
                  id: `env-${Date.now()}`,
                  name: "",
                  type: "development",
                  status: "healthy",
                  protected: false,
                });
              }
            }}
          >
            <Icon name="plus" className="h-3.5 w-3.5" />
            {tab === "templates"
              ? "Create template"
              : tab === "runners"
                ? "Register runner"
                : "Create environment"}
          </Button>
        </div>
      </div>

      <div className="nf-card overflow-hidden">
        <SubTabs
          ariaLabel="Environment sections"
          tabs={subTabs.map((item) => ({
            ...item,
            count:
              item.id === "environments"
                ? config.environments.length
                : item.id === "templates"
                  ? config.deploymentTemplates.length
                  : item.id === "runners"
                    ? config.buildRunners.length
                    : item.id === "variables"
                      ? config.envVariables.length
                      : item.id === "domains"
                        ? config.domains.length
                        : undefined,
          }))}
          active={tab}
          onChange={setTab}
          className="px-3 pt-1"
        />

        {tab === "environments" ? (
          <ManagementTable
            rows={config.environments}
            columns={envColumns}
            searchPlaceholder="Search environments…"
            onRowClick={(row) => setEnvDrawer({ ...row })}
            actions={[
              { label: "Configure", icon: "settings", onClick: (row) => setEnvDrawer({ ...row }) },
              {
                label: "Check health",
                icon: "activity",
                onClick: (row) => {
                  setChecking(row.id);
                  window.setTimeout(() => {
                    setChecking(null);
                    audit({
                      action: "Health check requested",
                      resourceType: "Environment",
                      resourceId: row.name,
                      origin: "Admin · Environments",
                      updated: "Probe queued",
                    });
                  }, 1000);
                },
              },
              {
                label: "Disable environment",
                icon: "lock",
                danger: true,
                hidden: (row) => row.protected || row.status === "disabled",
                onClick: (row) =>
                  setConfirm({
                    title: `Disable ${row.name}?`,
                    detail:
                      "Deployments to this environment are blocked until it is re-enabled. Running workloads are unaffected.",
                    action: () =>
                      update(
                        "environments",
                        (rows) =>
                          rows.map((item) =>
                            item.id === row.id ? { ...item, status: "disabled" } : item,
                          ),
                        {
                          action: "Environment disabled",
                          resourceType: "Environment",
                          resourceId: row.name,
                          origin: "Admin · Environments",
                        },
                      ),
                  }),
              },
              {
                label: "Enable environment",
                icon: "check-circle",
                hidden: (row) => row.status !== "disabled",
                onClick: (row) =>
                  update(
                    "environments",
                    (rows) =>
                      rows.map((item) =>
                        item.id === row.id ? { ...item, status: "healthy" } : item,
                      ),
                    {
                      action: "Environment enabled",
                      resourceType: "Environment",
                      resourceId: row.name,
                      origin: "Admin · Environments",
                    },
                  ),
              },
            ]}
            toolbarExtra={
              checking ? <span className="text-[9.5px] text-brand">Checking…</span> : null
            }
          />
        ) : null}

        {tab === "templates" ? (
          <div className="grid gap-2 p-3 sm:grid-cols-2">
            {config.deploymentTemplates.map((template) => (
              <div
                key={template.id}
                className="flex flex-col rounded-xl border border-line bg-elevated/20 p-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-brand/25 bg-brand-soft text-brand">
                    <Icon name="boxes" className="h-3.5 w-3.5" />
                  </span>
                  <StatusPill status={template.status} />
                </div>
                <p className="mt-1.5 text-[11px] font-semibold text-ink">{template.name}</p>
                <p className="mt-0.5 line-clamp-2 text-[9px] leading-snug text-subtle">
                  {template.description}
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {template.stack.slice(0, 3).map((item) => (
                    <span
                      key={item}
                      className="rounded border border-line bg-surface px-1 py-0.5 text-[8.5px] text-muted"
                    >
                      {item}
                    </span>
                  ))}
                </div>
                <div className="mt-2 space-y-0.5 border-t border-line pt-1.5 font-mono text-[8.5px] text-subtle">
                  <p className="truncate">install · {template.installCommand}</p>
                  <p className="truncate">build · {template.buildCommand}</p>
                  <p className="truncate">out · {template.outputDirectory}</p>
                  <p className="truncate">url · {template.urlPattern}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setTemplateDrawer({ ...template })}
                  className="mt-2 text-left text-[9.5px] font-medium text-brand hover:text-brand-strong"
                >
                  Edit template
                </button>
              </div>
            ))}
          </div>
        ) : null}

        {tab === "runners" ? (
          <ManagementTable
            rows={config.buildRunners}
            columns={runnerColumns}
            searchPlaceholder="Search runners…"
            onRowClick={(row) => setRunnerDrawer({ ...row })}
            actions={[
              { label: "Configure runner", icon: "settings", onClick: (row) => setRunnerDrawer({ ...row }) },
            ]}
          />
        ) : null}

        {tab === "variables" ? (
          <div>
            <div className="flex items-center gap-1.5 border-b border-line px-3 py-2">
              <Icon name="lock" className="h-3 w-3 text-warn" />
              <p className="text-[9.5px] text-subtle">
                Sensitive values are stored as vault references and never rendered.
              </p>
            </div>
            <div className="divide-y divide-line">
              {config.envVariables.map((variable) => (
                <div
                  key={variable.id}
                  className="flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2"
                >
                  <span className="flex min-w-[170px] flex-1 items-center gap-1.5">
                    <span className="truncate font-mono text-[10px] font-medium text-ink">
                      {variable.name}
                    </span>
                    {variable.secret ? (
                      <Badge tone="warn" className="px-1.5 py-[1px] text-[8.5px]">
                        Secret
                      </Badge>
                    ) : null}
                    {variable.required ? (
                      <span className="text-danger">*</span>
                    ) : null}
                  </span>
                  <span className="min-w-[160px] flex-1 truncate font-mono text-[9px] text-subtle">
                    {variable.secret ? variable.valueRef : variable.valueRef}
                  </span>
                  <span className="shrink-0 text-[9px] text-muted">
                    {envName(variable.environmentId)}
                  </span>
                  <span className="shrink-0 font-mono text-[8.5px] text-subtle">
                    {variable.type}
                  </span>
                  <span className="shrink-0 text-[8.5px] text-subtle">
                    {variable.lastUpdated}
                  </span>
                  <button
                    type="button"
                    onClick={() => setVarDrawer({ ...variable })}
                    className="shrink-0 text-[9.5px] font-medium text-brand hover:text-brand-strong"
                  >
                    Edit
                  </button>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {tab === "domains" ? (
          <div className="divide-y divide-line">
            {config.domains.map((domain) => (
              <div
                key={domain.id}
                className="flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2"
              >
                <span className="min-w-[190px] flex-1">
                  <span className="block truncate font-mono text-[10px] font-medium text-ink">
                    {domain.domain}
                  </span>
                  <span className="block truncate font-mono text-[8.5px] text-subtle">
                    alias · {domain.alias}
                  </span>
                </span>
                <span className="shrink-0 text-[9px] text-muted">
                  {envName(domain.environmentId)}
                </span>
                <StatusPill status={domain.dns} label={`DNS ${domain.dns}`} />
                <StatusPill status={domain.ssl === "active" ? "active" : "pending"} label={`SSL ${domain.ssl}`} />
                <button
                  type="button"
                  onClick={() => setDomainDrawer({ ...domain })}
                  className="shrink-0 text-[9.5px] font-medium text-brand hover:text-brand-strong"
                >
                  Configure
                </button>
              </div>
            ))}
          </div>
        ) : null}

        {tab === "infrastructure" ? (
          <div className="grid gap-3 p-3 lg:grid-cols-2">
            {[
              {
                title: "Resource limits",
                icon: "gauge",
                rows: config.environments.map((env) => [
                  env.name,
                  `${env.cpuLimit} · ${env.memoryLimit}`,
                ]),
              },
              {
                title: "Approval binding",
                icon: "shield-check",
                rows: config.environments.map((env) => [
                  env.name,
                  env.approvalPolicyId
                    ? config.approvalPolicies.find((row) => row.id === env.approvalPolicyId)?.name ??
                      "—"
                    : "No gate",
                ]),
              },
              {
                title: "Rollback strategy",
                icon: "refresh",
                rows: config.environments.map((env) => [env.name, env.rollbackStrategy]),
              },
              {
                title: "Health endpoint",
                icon: "activity",
                rows: config.environments.map((env) => [env.name, env.healthEndpoint]),
              },
            ].map((group) => (
              <AdminPanel key={group.title} icon={group.icon} title={group.title}>
                <div className="space-y-1">
                  {group.rows.map(([label, value]) => (
                    <div
                      key={label}
                      className="flex items-center justify-between gap-2 rounded-lg border border-line bg-elevated/30 px-2 py-1.5"
                    >
                      <span className="shrink-0 text-[9.5px] text-subtle">{label}</span>
                      <span className="min-w-0 truncate text-right text-[10px] text-ink">
                        {value}
                      </span>
                    </div>
                  ))}
                </div>
              </AdminPanel>
            ))}
          </div>
        ) : null}
      </div>

      <ProtectedNote>
        Production is a protected environment. Its approval binding (G4) and rollback strategy
        cannot be removed, only tuned within policy.
      </ProtectedNote>

      {envDrawer ? (
        <ConfigDrawer
          open
          onClose={() => setEnvDrawer(null)}
          title={envDrawer.name || "Create environment"}
          subtitle={envDrawer.protected ? "Protected environment" : "Environment configuration"}
          width={640}
          footer={
            <Button
              variant="primary"
              size="sm"
              disabled={envDrawer.name.trim().length < 2}
              onClick={() => {
                const exists = config.environments.some((row) => row.id === envDrawer.id);
                update(
                  "environments",
                  (rows) =>
                    exists
                      ? rows.map((row) => (row.id === envDrawer.id ? envDrawer : row))
                      : [envDrawer, ...rows],
                  {
                    action: exists ? "Environment updated" : "Environment created",
                    resourceType: "Environment",
                    resourceId: envDrawer.name,
                    origin: "Admin · Environments",
                    environment: envDrawer.type,
                  },
                );
                setEnvDrawer(null);
              }}
            >
              <Icon name="save" className="h-3.5 w-3.5" />
              Save environment
            </Button>
          }
        >
          <div className="space-y-3">
            <div className="grid gap-2.5 sm:grid-cols-2">
              <Field label="Environment name" required>
                <TextInput
                  value={envDrawer.name}
                  onChange={(event) => setEnvDrawer({ ...envDrawer, name: event.target.value })}
                />
              </Field>
              <Field label="Environment type">
                <Select
                  value={envDrawer.type}
                  onChange={(value) =>
                    setEnvDrawer({ ...envDrawer, type: value as EnvironmentRecord["type"] })
                  }
                  options={["development", "testing", "uat", "staging", "production"].map(
                    (item) => ({ value: item, label: item }),
                  )}
                  ariaLabel="Environment type"
                />
              </Field>
              <Field label="Cloud / hosting provider">
                <TextInput
                  value={envDrawer.provider}
                  onChange={(event) => setEnvDrawer({ ...envDrawer, provider: event.target.value })}
                />
              </Field>
              <Field label="Region">
                <TextInput
                  value={envDrawer.region}
                  onChange={(event) => setEnvDrawer({ ...envDrawer, region: event.target.value })}
                />
              </Field>
              <Field label="Base URL" className="sm:col-span-2">
                <TextInput
                  value={envDrawer.baseUrl}
                  onChange={(event) => setEnvDrawer({ ...envDrawer, baseUrl: event.target.value })}
                />
              </Field>
              <Field label="Deployment method">
                <TextInput
                  value={envDrawer.deploymentMethod}
                  onChange={(event) =>
                    setEnvDrawer({ ...envDrawer, deploymentMethod: event.target.value })
                  }
                />
              </Field>
              <Field label="Runtime">
                <TextInput
                  value={envDrawer.runtime}
                  onChange={(event) => setEnvDrawer({ ...envDrawer, runtime: event.target.value })}
                />
              </Field>
              <Field label="Health check endpoint">
                <TextInput
                  value={envDrawer.healthEndpoint}
                  onChange={(event) =>
                    setEnvDrawer({ ...envDrawer, healthEndpoint: event.target.value })
                  }
                />
              </Field>
              <Field label="Rollback strategy">
                <TextInput
                  value={envDrawer.rollbackStrategy}
                  onChange={(event) =>
                    setEnvDrawer({ ...envDrawer, rollbackStrategy: event.target.value })
                  }
                  disabled={envDrawer.protected}
                />
              </Field>
            </div>
            {envDrawer.protected ? (
              <ProtectedNote>
                Production is protected. Approval binding and rollback strategy stay enforced.
              </ProtectedNote>
            ) : null}
          </div>
        </ConfigDrawer>
      ) : null}

      {templateDrawer ? (
        <ConfigDrawer
          open
          onClose={() => setTemplateDrawer(null)}
          title={templateDrawer.name || "Create deployment template"}
          subtitle="Configurable defaults — treat all commands as editable"
          width={640}
          footer={
            <Button
              variant="primary"
              size="sm"
              disabled={templateDrawer.name.trim().length < 2}
              onClick={() => {
                const exists = config.deploymentTemplates.some(
                  (row) => row.id === templateDrawer.id,
                );
                update(
                  "deploymentTemplates",
                  (rows) =>
                    exists
                      ? rows.map((row) =>
                          row.id === templateDrawer.id ? templateDrawer : row,
                        )
                      : [templateDrawer, ...rows],
                  {
                    action: exists ? "Deployment template updated" : "Deployment template created",
                    resourceType: "DeploymentTemplate",
                    resourceId: templateDrawer.name,
                    origin: "Admin · Deployment Templates",
                  },
                );
                setTemplateDrawer(null);
              }}
            >
              <Icon name="save" className="h-3.5 w-3.5" />
              Save template
            </Button>
          }
        >
          <div className="space-y-3">
            <div className="grid gap-2.5 sm:grid-cols-2">
              <Field label="Template name" required className="sm:col-span-2">
                <TextInput
                  value={templateDrawer.name}
                  onChange={(event) =>
                    setTemplateDrawer({ ...templateDrawer, name: event.target.value })
                  }
                />
              </Field>
              <Field label="Base branch">
                <TextInput
                  value={templateDrawer.branch}
                  onChange={(event) =>
                    setTemplateDrawer({ ...templateDrawer, branch: event.target.value })
                  }
                />
              </Field>
              <Field label="Root directory">
                <TextInput
                  value={templateDrawer.rootDirectory}
                  onChange={(event) =>
                    setTemplateDrawer({ ...templateDrawer, rootDirectory: event.target.value })
                  }
                />
              </Field>
              <Field label="Install command">
                <TextInput
                  value={templateDrawer.installCommand}
                  onChange={(event) =>
                    setTemplateDrawer({ ...templateDrawer, installCommand: event.target.value })
                  }
                />
              </Field>
              <Field label="Build command">
                <TextInput
                  value={templateDrawer.buildCommand}
                  onChange={(event) =>
                    setTemplateDrawer({ ...templateDrawer, buildCommand: event.target.value })
                  }
                />
              </Field>
              <Field label="Build output directory">
                <TextInput
                  value={templateDrawer.outputDirectory}
                  onChange={(event) =>
                    setTemplateDrawer({ ...templateDrawer, outputDirectory: event.target.value })
                  }
                />
              </Field>
              <Field label="Build location">
                <Select
                  value={templateDrawer.buildLocation}
                  onChange={(value) =>
                    setTemplateDrawer({ ...templateDrawer, buildLocation: value })
                  }
                  options={[
                    { value: "Hosted build", label: "Hosted build" },
                    { value: "Runner pool", label: "Runner pool" },
                    { value: "Self-hosted", label: "Self-hosted" },
                  ]}
                  ariaLabel="Build location"
                />
              </Field>
              <Field label="Deploy command">
                <TextInput
                  value={templateDrawer.deployCommand}
                  onChange={(event) =>
                    setTemplateDrawer({ ...templateDrawer, deployCommand: event.target.value })
                  }
                />
              </Field>
              <Field label="URL alias pattern">
                <TextInput
                  value={templateDrawer.urlPattern}
                  onChange={(event) =>
                    setTemplateDrawer({ ...templateDrawer, urlPattern: event.target.value })
                  }
                />
              </Field>
            </div>
            <div className="rounded-lg border border-line bg-elevated/30 p-2.5">
              <Toggle
                compact={false}
                checked={templateDrawer.approvalRequired}
                onChange={(checked) =>
                  setTemplateDrawer({ ...templateDrawer, approvalRequired: checked })
                }
                label="Approval required before deploy"
                hint="Adds the environment's approval gate to this template."
              />
            </div>
          </div>
        </ConfigDrawer>
      ) : null}

      {runnerDrawer ? (
        <ConfigDrawer
          open
          onClose={() => setRunnerDrawer(null)}
          title={runnerDrawer.name || "Register build runner"}
          subtitle="Capacity, isolation and network policy"
          width={560}
          footer={
            <Button
              variant="primary"
              size="sm"
              disabled={runnerDrawer.name.trim().length < 2}
              onClick={() => {
                const exists = config.buildRunners.some((row) => row.id === runnerDrawer.id);
                update(
                  "buildRunners",
                  (rows) =>
                    exists
                      ? rows.map((row) => (row.id === runnerDrawer.id ? runnerDrawer : row))
                      : [runnerDrawer, ...rows],
                  {
                    action: exists ? "Runner updated" : "Runner registered",
                    resourceType: "BuildRunner",
                    resourceId: runnerDrawer.name,
                    origin: "Admin · Build Runners",
                  },
                );
                setRunnerDrawer(null);
              }}
            >
              <Icon name="save" className="h-3.5 w-3.5" />
              Save runner
            </Button>
          }
        >
          <div className="grid gap-2.5 sm:grid-cols-2">
            <Field label="Runner name" required className="sm:col-span-2">
              <TextInput
                value={runnerDrawer.name}
                onChange={(event) => setRunnerDrawer({ ...runnerDrawer, name: event.target.value })}
              />
            </Field>
            <Field label="CPU limit">
              <TextInput
                type="number"
                value={String(runnerDrawer.cpu)}
                onChange={(event) =>
                  setRunnerDrawer({ ...runnerDrawer, cpu: Number(event.target.value) || 0 })
                }
              />
            </Field>
            <Field label="Memory (GB)">
              <TextInput
                type="number"
                value={String(runnerDrawer.memoryGb)}
                onChange={(event) =>
                  setRunnerDrawer({ ...runnerDrawer, memoryGb: Number(event.target.value) || 0 })
                }
              />
            </Field>
            <Field label="Max concurrent jobs">
              <TextInput
                type="number"
                value={String(runnerDrawer.maxConcurrentJobs)}
                onChange={(event) =>
                  setRunnerDrawer({
                    ...runnerDrawer,
                    maxConcurrentJobs: Number(event.target.value) || 0,
                  })
                }
              />
            </Field>
            <Field label="Timeout (minutes)">
              <TextInput
                type="number"
                value={String(runnerDrawer.timeoutMinutes)}
                onChange={(event) =>
                  setRunnerDrawer({
                    ...runnerDrawer,
                    timeoutMinutes: Number(event.target.value) || 0,
                  })
                }
              />
            </Field>
            <Field label="Network policy" className="sm:col-span-2">
              <TextInput
                value={runnerDrawer.networkPolicy}
                onChange={(event) =>
                  setRunnerDrawer({ ...runnerDrawer, networkPolicy: event.target.value })
                }
              />
            </Field>
          </div>
        </ConfigDrawer>
      ) : null}

      {varDrawer ? (
        <ConfigDrawer
          open
          onClose={() => setVarDrawer(null)}
          title={varDrawer.name}
          subtitle="Sensitive values stay as vault references"
          width={480}
          footer={
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                update(
                  "envVariables",
                  (rows) => rows.map((row) => (row.id === varDrawer.id ? varDrawer : row)),
                  {
                    action: "Environment variable updated",
                    resourceType: "EnvVariable",
                    resourceId: varDrawer.name,
                    origin: "Admin · Environment Variables",
                  },
                );
                setVarDrawer(null);
              }}
            >
              <Icon name="save" className="h-3.5 w-3.5" />
              Save variable
            </Button>
          }
        >
          <div className="space-y-3">
            <Field label="Value / secret reference">
              <TextInput
                value={varDrawer.valueRef}
                onChange={(event) => setVarDrawer({ ...varDrawer, valueRef: event.target.value })}
              />
            </Field>
            <Field label="Environment">
              <Select
                value={varDrawer.environmentId}
                onChange={(value) => setVarDrawer({ ...varDrawer, environmentId: value })}
                options={config.environments.map((env) => ({ value: env.id, label: env.name }))}
                ariaLabel="Variable environment"
              />
            </Field>
            <div className="rounded-lg border border-line bg-elevated/30 p-2.5">
              <Toggle
                compact={false}
                checked={varDrawer.secret}
                onChange={(checked) => setVarDrawer({ ...varDrawer, secret: checked })}
                label="Sensitive value"
                hint="Stores a vault reference rather than a literal value."
              />
            </div>
          </div>
        </ConfigDrawer>
      ) : null}

      {domainDrawer ? (
        <ConfigDrawer
          open
          onClose={() => setDomainDrawer(null)}
          title={domainDrawer.domain}
          subtitle="DNS, SSL and verification status"
          width={480}
          footer={
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                update(
                  "domains",
                  (rows) => rows.map((row) => (row.id === domainDrawer.id ? domainDrawer : row)),
                  {
                    action: "Domain configuration updated",
                    resourceType: "Domain",
                    resourceId: domainDrawer.domain,
                    origin: "Admin · Domains",
                  },
                );
                setDomainDrawer(null);
              }}
            >
              <Icon name="save" className="h-3.5 w-3.5" />
              Save domain
            </Button>
          }
        >
          <div className="space-y-3">
            <Field label="URL alias">
              <TextInput
                value={domainDrawer.alias}
                onChange={(event) => setDomainDrawer({ ...domainDrawer, alias: event.target.value })}
              />
            </Field>
            <FieldGrid
              rows={[
                ["DNS", <StatusPill key="dns" status={domainDrawer.dns} />],
                ["SSL", <StatusPill key="ssl" status={domainDrawer.ssl === "active" ? "active" : "pending"} />],
                ["Verification", <StatusPill key="v" status={domainDrawer.verification} />],
              ]}
            />
            <p className="text-[9.5px] leading-relaxed text-subtle">
              DNS and certificate state come from the hosting provider. Use Validate to re-query
              the backend; this form cannot mark a domain verified on its own.
            </p>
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
