"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, TextInput, Select, Toggle, TextArea } from "@/components/projects/wizard/fields";
import { agentTemplates } from "@/components/agents/template-data";
import {
  AdminEmpty,
  AdminLink,
  AdminPanel,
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
  AgentRecord,
  AiProvider,
  KnowledgeSource,
  McpServer,
  ToolRecord,
} from "../config/types";

type SubTab = "agents" | "templates" | "models" | "tools" | "mcp" | "knowledge";

const subTabs: { id: SubTab; label: string }[] = [
  { id: "agents", label: "Agents" },
  { id: "templates", label: "Agent Templates" },
  { id: "models", label: "AI Providers & Models" },
  { id: "tools", label: "Tools" },
  { id: "mcp", label: "MCP Servers" },
  { id: "knowledge", label: "Knowledge Sources" },
];

const agentTypes = [
  { value: "Master Agent", label: "Master Agent" },
  { value: "Supervisor Agent", label: "Supervisor Agent" },
  { value: "Specialist Agent", label: "Specialist Agent" },
  { value: "Sub-agent", label: "Sub-agent" },
];

export function RegistryTab() {
  const { config, update, audit } = useAdminConfig();
  const [tab, setTab] = useState<SubTab>("agents");

  const [agentDrawer, setAgentDrawer] = useState<{ open: boolean; agent: AgentRecord } | null>(null);
  const [toolDrawer, setToolDrawer] = useState<ToolRecord | null>(null);
  const [providerDrawer, setProviderDrawer] = useState<AiProvider | null>(null);
  const [mcpDrawer, setMcpDrawer] = useState<McpServer | null>(null);
  const [kbDrawer, setKnowledgeDrawer] = useState<KnowledgeSource | null>(null);
  const [templateDetail, setTemplateDetail] = useState<string | null>(null);
  const [testing, setTesting] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<{
    title: string;
    detail: string;
    action: () => void;
  } | null>(null);
  const [typeFilter, setTypeFilter] = useState("all");

  const providerName = (id: string) => config.providers.find((p) => p.id === id)?.name ?? "—";
  const modelName = (id: string) => config.models.find((m) => m.id === id)?.name ?? "—";

  const filteredAgents = useMemo(
    () =>
      config.agents.filter((agent) => typeFilter === "all" || agent.type === typeFilter),
    [config.agents, typeFilter],
  );

  const agentColumns: Column<AgentRecord>[] = [
    {
      key: "agent",
      label: "Agent",
      width: "28%",
      render: (agent) => (
        <span className="flex min-w-0 items-center gap-2">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-brand/20 bg-brand-soft text-brand">
            <Icon name={agent.icon} className="h-3 w-3" />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-[10.5px] font-medium text-ink">
              {agent.name}
            </span>
            <span className="block truncate font-mono text-[8.5px] text-subtle">
              {agent.id}
            </span>
          </span>
        </span>
      ),
      sortValue: (agent) => agent.name,
      searchValue: (agent) => `${agent.name} ${agent.id} ${agent.category}`,
    },
    {
      key: "type",
      label: "Type",
      width: "16%",
      render: (agent) => (
        <span className="truncate text-[10px]">{agent.type}</span>
      ),
      sortValue: (agent) => agent.type,
      searchValue: (agent) => agent.type,
      hideBelow: "md",
    },
    {
      key: "model",
      label: "Model",
      width: "16%",
      render: (agent) => (
        <span className="block truncate font-mono text-[9px]">
          {modelName(agent.modelId)}
        </span>
      ),
      sortValue: (agent) => modelName(agent.modelId),
      hideBelow: "lg",
    },
    {
      key: "exec",
      label: "Executions",
      width: "10%",
      align: "right",
      render: (agent) => <span className="tnum">{agent.totalExecutions}</span>,
      sortValue: (agent) => agent.totalExecutions,
      hideBelow: "md",
    },
    {
      key: "success",
      label: "Success",
      width: "9%",
      align: "right",
      render: (agent) => (
        <span className={cn("tnum", agent.successRate >= 95 ? "text-success" : "text-warn")}>
          {agent.successRate}%
        </span>
      ),
      sortValue: (agent) => agent.successRate,
      hideBelow: "lg",
    },
    {
      key: "status",
      label: "Status",
      width: "11%",
      render: (agent) => <StatusPill status={agent.status} />,
      sortValue: (agent) => agent.status,
      searchValue: (agent) => agent.status,
    },
  ];

  const toolColumns: Column<ToolRecord>[] = [
    {
      key: "tool",
      label: "Tool",
      width: "26%",
      render: (tool) => (
        <span className="min-w-0">
          <span className="block truncate text-[10.5px] font-medium text-ink">{tool.name}</span>
          <span className="block truncate text-[9px] text-subtle">{tool.category}</span>
        </span>
      ),
      sortValue: (tool) => tool.name,
      searchValue: (tool) => `${tool.name} ${tool.category} ${tool.type}`,
    },
    { key: "type", label: "Type", width: "16%", render: (tool) => <span className="truncate text-[10px]">{tool.type}</span>, sortValue: (tool) => tool.type, searchValue: (tool) => tool.type, hideBelow: "md" },
    {
      key: "agents",
      label: "Agents",
      width: "10%",
      align: "right",
      render: (tool) => <span className="tnum">{tool.allowedAgentIds.length}</span>,
      sortValue: (tool) => tool.allowedAgentIds.length,
      hideBelow: "lg",
    },
    {
      key: "approval",
      label: "Approval",
      width: "12%",
      render: (tool) =>
        tool.humanApproval ? (
          <Badge tone="warn" className="px-1.5 py-[2px] text-[9px]">
            Human
          </Badge>
        ) : (
          <span className="text-[9.5px] text-subtle">Automatic</span>
        ),
      hideBelow: "lg",
    },
    { key: "version", label: "Version", width: "10%", render: (tool) => <span className="font-mono text-[9px]">{tool.version}</span>, hideBelow: "xl" },
    { key: "status", label: "Status", width: "11%", render: (tool) => <StatusPill status={tool.status} />, sortValue: (tool) => tool.status, searchValue: (tool) => tool.status },
  ];

  const modelColumns: Column<(typeof config.models)[number]>[] = [
    { key: "model", label: "Model", width: "24%", render: (m) => (<span><span className="block truncate text-[10.5px] font-medium text-ink">{m.name}</span><span className="block truncate font-mono text-[8.5px] text-subtle">{m.identifier}</span></span>), sortValue: (m) => m.name, searchValue: (m) => `${m.name} ${m.identifier} ${m.category}` },
    { key: "provider", label: "Provider", width: "15%", render: (m) => <span className="truncate">{providerName(m.providerId)}</span>, sortValue: (m) => providerName(m.providerId), hideBelow: "md" },
    { key: "category", label: "Category", width: "13%", render: (m) => <span className="capitalize">{m.category}</span>, sortValue: (m) => m.category, searchValue: (m) => m.category, hideBelow: "lg" },
    { key: "ctx", label: "Context", width: "12%", align: "right", render: (m) => <span className="tnum">{(m.contextWindow / 1000).toFixed(0)}k</span>, sortValue: (m) => m.contextWindow, hideBelow: "md" },
    { key: "price", label: "$/MTok in", width: "12%", align: "right", render: (m) => <span className="tnum">${m.inputPricePerMTok}</span>, sortValue: (m) => m.inputPricePerMTok, hideBelow: "lg" },
    { key: "status", label: "Status", width: "10%", render: (m) => <StatusPill status={m.status} />, sortValue: (m) => m.status },
  ];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">
            Agent & Tool Registry
          </h2>
          <p className="mt-0.5 text-[11.5px] text-muted">
            Central catalogue of reusable agents, models, tools, MCP servers and knowledge.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <Button size="sm" onClick={() => setTab("models")}>
            <Icon name="sparkles" className="h-3.5 w-3.5" />
            Add Provider
          </Button>
          <Button size="sm" onClick={() => setTab("tools")}>
            <Icon name="blocks" className="h-3.5 w-3.5" />
            Register Tool
          </Button>
          <Link
            href="/agents/register"
            className="inline-flex h-7 items-center gap-1.5 rounded-lg bg-brand px-2.5 text-[12px] font-medium text-white transition-colors hover:bg-brand-strong"
          >
            <Icon name="plus" className="h-3.5 w-3.5" />
            Register Agent
          </Link>
        </div>
      </div>

      <div className="nf-card overflow-hidden">
        <SubTabs
          ariaLabel="Registry sections"
          tabs={subTabs.map((item) => ({
            ...item,
            count:
              item.id === "agents"
                ? config.agents.length
                : item.id === "templates"
                  ? agentTemplates.length
                  : item.id === "models"
                    ? config.models.length
                    : item.id === "tools"
                      ? config.tools.length
                      : item.id === "mcp"
                        ? config.mcpServers.length
                        : config.knowledge.length,
          }))}
          active={tab}
          onChange={setTab}
          className="px-3 pt-1"
        />

        {tab === "agents" ? (
          <ManagementTable
            rows={filteredAgents}
            columns={agentColumns}
            searchPlaceholder="Search agents by name, category or model…"
            filters={[
              {
                value: typeFilter,
                ariaLabel: "Filter by agent type",
                onChange: setTypeFilter,
                options: [{ value: "all", label: "All types" }, ...agentTypes],
              },
            ]}
            onRowClick={(agent) => setAgentDrawer({ open: true, agent: { ...agent } })}
            actions={[
              { label: "Configure agent", icon: "settings", onClick: (agent) => setAgentDrawer({ open: true, agent: { ...agent } }) },
              {
                label: "Duplicate agent",
                icon: "copy",
                onClick: (agent) =>
                  update(
                    "agents",
                    (rows) => [
                      {
                        ...agent,
                        id: `${agent.id}-copy-${Date.now().toString().slice(-4)}`,
                        name: `${agent.name} (copy)`,
                        status: "draft",
                      },
                      ...rows,
                    ],
                    {
                      action: "Agent duplicated",
                      resourceType: "Agent",
                      resourceId: agent.name,
                      origin: "Admin · Agent Registry",
                    },
                  ),
              },
              {
                label: "Test agent",
                icon: "play",
                onClick: (agent) => {
                  setTesting(agent.id);
                  window.setTimeout(() => {
                    setTesting(null);
                    audit({
                      action: "Agent test invocation",
                      resourceType: "Agent",
                      resourceId: agent.id,
                      origin: "Admin · Agent Registry",
                      updated: "Dry run completed · no project writes",
                    });
                  }, 1200);
                },
              },
              {
                label: "Disable",
                icon: "lock",
                danger: true,
                hidden: (agent) => agent.status === "paused",
                onClick: (agent) =>
                  setConfirm({
                    title: `Pause ${agent.name}?`,
                    detail:
                      "The agent stops accepting new tasks. Running executions continue to their next checkpoint.",
                    action: () =>
                      update(
                        "agents",
                        (rows) =>
                          rows.map((row) =>
                            row.id === agent.id ? { ...row, status: "paused" } : row,
                          ),
                        {
                          action: "Agent paused",
                          resourceType: "Agent",
                          resourceId: agent.name,
                          origin: "Admin · Agent Registry",
                        },
                      ),
                  }),
              },
              {
                label: "Enable",
                icon: "check-circle",
                hidden: (agent) => agent.status === "active",
                onClick: (agent) =>
                  update(
                    "agents",
                    (rows) =>
                      rows.map((row) =>
                        row.id === agent.id ? { ...row, status: "active" } : row,
                      ),
                    {
                      action: "Agent enabled",
                      resourceType: "Agent",
                      resourceId: agent.name,
                      origin: "Admin · Agent Registry",
                    },
                  ),
              },
            ]}
            toolbarExtra={
              <span className="text-[9.5px] text-subtle">
                {testing ? "Testing agent…" : "Registry-backed · v1.4.0"}
              </span>
            }
          />
        ) : null}

        {tab === "templates" ? (
          <div className="p-3">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <p className="text-[10.5px] text-subtle">
                {agentTemplates.filter((t) => !t.custom).length} SDLC blueprints · shared with{" "}
                <Link href="/agents/templates" className="text-brand hover:underline">
                  the template library
                </Link>
              </p>
              <Badge tone="brand">Single source of truth</Badge>
            </div>
            <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
              {agentTemplates
                .filter((template) => !template.custom)
                .map((template) => (
                  <button
                    key={template.id}
                    type="button"
                    onClick={() => setTemplateDetail(template.id)}
                    className="flex flex-col rounded-xl border border-line bg-elevated/20 p-2.5 text-left transition-colors hover:border-brand/40 hover:bg-elevated/40"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-brand/20 bg-brand-soft text-brand">
                        <Icon name={template.icon} className="h-3.5 w-3.5" />
                      </span>
                      <span className="text-[8.5px] text-subtle">{template.sdlcPhase}</span>
                    </div>
                    <p className="mt-1.5 text-[11px] font-semibold leading-snug text-ink">
                      {template.name}
                    </p>
                    <p className="mt-0.5 line-clamp-2 text-[9px] leading-snug text-subtle">
                      {template.description}
                    </p>
                    <p className="mt-1.5 border-t border-line pt-1.5 text-[8.5px] text-subtle">
                      {template.agentType} · {template.tools.length} tools
                    </p>
                  </button>
                ))}
            </div>
          </div>
        ) : null}

        {tab === "models" ? (
          <div className="space-y-3 p-3">
            <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
              {config.providers.map((provider) => (
                <div
                  key={provider.id}
                  className="flex flex-col rounded-xl border border-line bg-elevated/20 p-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-brand/25 bg-brand-soft text-brand">
                      <Icon name="sparkles" className="h-3.5 w-3.5" />
                    </span>
                    <div className="flex items-center gap-1">
                      <StatusPill status={provider.connection} />
                      <button
                        type="button"
                        onClick={() =>
                          update(
                            "providers",
                            (rows) =>
                              rows.map((row) =>
                                row.id === provider.id
                                  ? { ...row, enabled: !row.enabled }
                                  : row,
                              ),
                            {
                              action: provider.enabled ? "Provider disabled" : "Provider enabled",
                              resourceType: "Provider",
                              resourceId: provider.name,
                              origin: "Admin · AI Providers",
                            },
                          )
                        }
                        aria-label={`${provider.enabled ? "Disable" : "Enable"} ${provider.name}`}
                        className={cn(
                          "relative h-[16px] w-[28px] rounded-full border transition-colors",
                          provider.enabled
                            ? "border-brand/60 bg-brand"
                            : "border-line-strong bg-elevated",
                        )}
                      >
                        <span
                          className={cn(
                            "absolute top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full bg-white transition-[left]",
                            provider.enabled ? "left-[13px]" : "left-[2px]",
                          )}
                        />
                      </button>
                    </div>
                  </div>
                  <p className="mt-1.5 text-[11px] font-semibold text-ink">{provider.name}</p>
                  <p className="truncate font-mono text-[8.5px] text-subtle">{provider.baseUrl}</p>
                  <p className="mt-1 truncate text-[8.5px] text-subtle">
                    {provider.credentialRef}
                  </p>
                  <div className="mt-1.5 flex items-center gap-1.5 border-t border-line pt-1.5">
                    <span className="text-[8.5px] text-subtle">
                      {provider.models.length} models · ${provider.monthlyBudgetUsd}/mo
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setTesting(provider.id);
                        window.setTimeout(() => setTesting(null), 1200);
                      }}
                      className="ml-auto text-[9px] font-medium text-brand hover:text-brand-strong"
                    >
                      {testing === provider.id ? "Testing…" : "Test"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setProviderDrawer({ ...provider })}
                      className="text-[9px] font-medium text-muted hover:text-ink"
                    >
                      Configure
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <AdminPanel icon="cpu" title="Models" subtitle="Capabilities, limits and pricing" padded={false}>
              <ManagementTable
                rows={config.models}
                columns={modelColumns}
                searchPlaceholder="Search models…"
                pageSize={6}
              />
            </AdminPanel>
          </div>
        ) : null}

        {tab === "tools" ? (
          <ManagementTable
            rows={config.tools}
            columns={toolColumns}
            searchPlaceholder="Search tools by name, category or type…"
            onRowClick={(tool) => setToolDrawer({ ...tool })}
            actions={[
              { label: "Configure tool", icon: "settings", onClick: (tool) => setToolDrawer({ ...tool }) },
              {
                label: "Test tool",
                icon: "play",
                onClick: (tool) => {
                  setTesting(tool.id);
                  window.setTimeout(() => {
                    setTesting(null);
                    audit({
                      action: "Tool test invocation",
                      resourceType: "Tool",
                      resourceId: tool.id,
                      origin: "Admin · Tool Registry",
                      updated: "Dry run · sandboxed, no external calls",
                    });
                  }, 1200);
                },
              },
              {
                label: "Disable",
                icon: "lock",
                danger: true,
                hidden: (tool) => tool.status === "disabled",
                onClick: (tool) =>
                  update(
                    "tools",
                    (rows) =>
                      rows.map((row) =>
                        row.id === tool.id ? { ...row, status: "disabled" } : row,
                      ),
                    {
                      action: "Tool disabled",
                      resourceType: "Tool",
                      resourceId: tool.name,
                      origin: "Admin · Tool Registry",
                    },
                  ),
              },
              {
                label: "Enable",
                icon: "check-circle",
                hidden: (tool) => tool.status === "active",
                onClick: (tool) =>
                  update(
                    "tools",
                    (rows) =>
                      rows.map((row) =>
                        row.id === tool.id ? { ...row, status: "active" } : row,
                      ),
                    {
                      action: "Tool enabled",
                      resourceType: "Tool",
                      resourceId: tool.name,
                      origin: "Admin · Tool Registry",
                    },
                  ),
              },
            ]}
          />
        ) : null}

        {tab === "mcp" ? (
          <div className="grid gap-2 p-3 sm:grid-cols-2 xl:grid-cols-3">
            {config.mcpServers.map((server) => (
              <div
                key={server.id}
                className="flex flex-col rounded-xl border border-line bg-elevated/20 p-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-brand/25 bg-brand-soft text-brand">
                    <Icon name="server" className="h-3.5 w-3.5" />
                  </span>
                  <StatusPill status={server.health} />
                </div>
                <p className="mt-1.5 text-[11px] font-semibold text-ink">{server.name}</p>
                <p className="truncate font-mono text-[8.5px] text-subtle">{server.transport}</p>
                <p className="mt-1 line-clamp-2 text-[9px] leading-snug text-subtle">
                  {server.description}
                </p>
                <div className="mt-1.5 flex items-center gap-1.5 border-t border-line pt-1.5 text-[8.5px] text-subtle">
                  <span>{server.availableTools} tools</span>
                  <span aria-hidden>·</span>
                  <span className="truncate">{server.allowedTools.length} allowed</span>
                  <button
                    type="button"
                    onClick={() => setMcpDrawer({ ...server })}
                    className="ml-auto text-[9px] font-medium text-brand hover:text-brand-strong"
                  >
                    Configure
                  </button>
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={() =>
                setMcpDrawer({
                  id: `mcp-${Date.now()}`,
                  name: "",
                  description: "",
                  transport: "streamable-http",
                  endpoint: "",
                  args: "",
                  envRefs: [],
                  authMethod: "Bearer token",
                  availableTools: 0,
                  allowedTools: [],
                  connectionTimeoutMs: 10000,
                  health: "unknown",
                  enabled: false,
                })
              }
              className="flex min-h-[132px] flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-line-strong p-3 text-center transition-colors hover:border-brand/40 hover:bg-brand-soft"
            >
              <Icon name="plus" className="h-4 w-4 text-brand" />
              <span className="text-[11px] font-medium text-ink">Connect MCP server</span>
              <span className="text-[9.5px] text-subtle">stdio, SSE or streamable HTTP</span>
            </button>
          </div>
        ) : null}

        {tab === "knowledge" ? (
          <div className="grid gap-2 p-3 sm:grid-cols-2">
            {config.knowledge.map((source) => (
              <div
                key={source.id}
                className="flex flex-col rounded-xl border border-line bg-elevated/20 p-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-brand/25 bg-brand-soft text-brand">
                    <Icon name="book" className="h-3.5 w-3.5" />
                  </span>
                  <StatusPill status={source.indexingStatus} />
                </div>
                <p className="mt-1.5 text-[11px] font-semibold text-ink">{source.name}</p>
                <p className="truncate font-mono text-[8.5px] text-subtle">{source.location}</p>
                <p className="mt-1 line-clamp-2 text-[9px] leading-snug text-subtle">
                  {source.description}
                </p>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 border-t border-line pt-1.5 text-[8.5px] text-subtle">
                  <span>{source.chunkSize} chunk</span>
                  <span aria-hidden>·</span>
                  <span>{source.refreshFrequency}</span>
                  <span aria-hidden>·</span>
                  <span>{source.agentIds.length} agents</span>
                  <button
                    type="button"
                    onClick={() =>
                      update(
                        "knowledge",
                        (rows) =>
                          rows.map((row) =>
                            row.id === source.id
                              ? { ...row, indexingStatus: "indexing", lastUpdated: "Just now" }
                              : row,
                          ),
                        {
                          action: "Knowledge source reindexed",
                          resourceType: "KnowledgeSource",
                          resourceId: source.name,
                          origin: "Admin · Knowledge Sources",
                        },
                      )
                    }
                    className="ml-auto text-[9px] font-medium text-brand hover:text-brand-strong"
                  >
                    Reindex
                  </button>
                  <button
                    type="button"
                    onClick={() => setKnowledgeDrawer({ ...source })}
                    className="text-[9px] font-medium text-muted hover:text-ink"
                  >
                    Configure
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : null}
      </div>

      <ProtectedNote>
        Agent and tool configuration here is the registry of record. Project-level overrides are
        allowed, but mandatory guardrails and provider credentials cannot be changed downstream.
      </ProtectedNote>

      {/* ------------------------------ drawers ------------------------------ */}

      {agentDrawer ? (
        <ConfigDrawer
          open={agentDrawer.open}
          onClose={() => setAgentDrawer(null)}
          title={agentDrawer.agent.name || "Configure agent"}
          subtitle={`${agentDrawer.agent.id} · owned by ${agentDrawer.agent.owner}`}
          width={700}
          footer={
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                update(
                  "agents",
                  (rows) =>
                    rows.map((row) =>
                      row.id === agentDrawer.agent.id ? agentDrawer.agent : row,
                    ),
                  {
                    action: "Agent configuration updated",
                    resourceType: "Agent",
                    resourceId: agentDrawer.agent.name,
                    origin: "Admin · Agent Registry",
                    updated: `${agentDrawer.agent.type} · ${agentDrawer.agent.modelId}`,
                  },
                );
                setAgentDrawer(null);
              }}
            >
              <Icon name="save" className="h-3.5 w-3.5" />
              Save agent
            </Button>
          }
        >
          <div className="space-y-3">
            <div className="grid gap-2.5 sm:grid-cols-2">
              <Field label="Agent name" required>
                <TextInput
                  value={agentDrawer.agent.name}
                  onChange={(event) =>
                    setAgentDrawer({
                      ...agentDrawer,
                      agent: { ...agentDrawer.agent, name: event.target.value },
                    })
                  }
                />
              </Field>
              <Field label="Agent type">
                <Select
                  value={agentDrawer.agent.type}
                  onChange={(value) =>
                    setAgentDrawer({
                      ...agentDrawer,
                      agent: { ...agentDrawer.agent, type: value as AgentRecord["type"] },
                    })
                  }
                  options={agentTypes}
                  ariaLabel="Agent type"
                />
              </Field>
              <Field label="Provider">
                <Select
                  value={agentDrawer.agent.providerId}
                  onChange={(value) =>
                    setAgentDrawer({
                      ...agentDrawer,
                      agent: { ...agentDrawer.agent, providerId: value },
                    })
                  }
                  options={config.providers.map((p) => ({ value: p.id, label: p.name }))}
                  ariaLabel="Agent provider"
                />
              </Field>
              <Field label="Model">
                <Select
                  value={agentDrawer.agent.modelId}
                  onChange={(value) =>
                    setAgentDrawer({
                      ...agentDrawer,
                      agent: { ...agentDrawer.agent, modelId: value },
                    })
                  }
                  options={config.models.map((m) => ({ value: m.id, label: m.name }))}
                  ariaLabel="Agent model"
                />
              </Field>
              <Field label="Owner">
                <TextInput
                  value={agentDrawer.agent.owner}
                  onChange={(event) =>
                    setAgentDrawer({
                      ...agentDrawer,
                      agent: { ...agentDrawer.agent, owner: event.target.value },
                    })
                  }
                />
              </Field>
              <Field label="Version">
                <TextInput
                  value={agentDrawer.agent.version}
                  onChange={(event) =>
                    setAgentDrawer({
                      ...agentDrawer,
                      agent: { ...agentDrawer.agent, version: event.target.value },
                    })
                  }
                />
              </Field>
            </div>

            <Field label="Objective">
              <TextInput
                value={agentDrawer.agent.objective}
                onChange={(event) =>
                  setAgentDrawer({
                    ...agentDrawer,
                    agent: { ...agentDrawer.agent, objective: event.target.value },
                  })
                }
              />
            </Field>

            <Field label="System instructions">
              <TextArea
                rows={5}
                value={agentDrawer.agent.systemInstructions}
                onChange={(event) =>
                  setAgentDrawer({
                    ...agentDrawer,
                    agent: { ...agentDrawer.agent, systemInstructions: event.target.value },
                  })
                }
              />
            </Field>

            <div>
              <p className="mb-1 text-[10px] font-medium uppercase tracking-[0.08em] text-subtle">
                Assigned tools
              </p>
              <div className="flex flex-wrap gap-1">
                {config.tools.map((tool) => {
                  const assigned = agentDrawer.agent.toolIds.includes(tool.id);
                  return (
                    <button
                      key={tool.id}
                      type="button"
                      onClick={() =>
                        setAgentDrawer({
                          ...agentDrawer,
                          agent: {
                            ...agentDrawer.agent,
                            toolIds: assigned
                              ? agentDrawer.agent.toolIds.filter((id) => id !== tool.id)
                              : [...agentDrawer.agent.toolIds, tool.id],
                          },
                        })
                      }
                      aria-pressed={assigned}
                      className={cn(
                        "rounded-md border px-1.5 py-1 text-[9.5px] transition-colors",
                        assigned
                          ? "border-brand bg-brand-soft text-brand"
                          : "border-line bg-elevated/50 text-muted hover:text-ink",
                      )}
                    >
                      {tool.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="mb-1 text-[10px] font-medium uppercase tracking-[0.08em] text-subtle">
                Assigned guardrails
              </p>
              <div className="flex flex-wrap gap-1">
                {config.guardrails.map((guardrail) => {
                  const assigned = agentDrawer.agent.guardrailIds.includes(guardrail.id);
                  const locked = guardrail.locked;
                  return (
                    <button
                      key={guardrail.id}
                      type="button"
                      disabled={locked}
                      onClick={() =>
                        setAgentDrawer({
                          ...agentDrawer,
                          agent: {
                            ...agentDrawer.agent,
                            guardrailIds: assigned
                              ? agentDrawer.agent.guardrailIds.filter((id) => id !== guardrail.id)
                              : [...agentDrawer.agent.guardrailIds, guardrail.id],
                          },
                        })
                      }
                      aria-pressed={assigned}
                      title={locked ? "Mandatory organisation guardrail" : undefined}
                      className={cn(
                        "inline-flex items-center gap-1 rounded-md border px-1.5 py-1 text-[9.5px]",
                        assigned
                          ? "border-success/40 bg-success-soft text-success"
                          : "border-line bg-elevated/50 text-muted",
                        locked && "cursor-not-allowed opacity-80",
                      )}
                    >
                      {locked ? <Icon name="lock" className="h-2.5 w-2.5" /> : null}
                      {guardrail.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-lg border border-line bg-elevated/30 p-2.5">
              <p className="mb-1.5 text-[10px] font-medium uppercase tracking-[0.08em] text-subtle">
                Input / output contract
              </p>
              <pre className="max-h-[120px] overflow-auto rounded-md bg-base p-2 font-mono text-[9px] leading-relaxed text-muted">
                {agentDrawer.agent.inputSchema}
              </pre>
            </div>
          </div>
        </ConfigDrawer>
      ) : null}

      {toolDrawer ? (
        <ConfigDrawer
          open
          onClose={() => setToolDrawer(null)}
          title={toolDrawer.name}
          subtitle={`${toolDrawer.id} · ${toolDrawer.type}`}
          width={640}
          footer={
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                update(
                  "tools",
                  (rows) => rows.map((row) => (row.id === toolDrawer.id ? toolDrawer : row)),
                  {
                    action: "Tool configuration updated",
                    resourceType: "Tool",
                    resourceId: toolDrawer.name,
                    origin: "Admin · Tool Registry",
                  },
                );
                setToolDrawer(null);
              }}
            >
              <Icon name="save" className="h-3.5 w-3.5" />
              Save tool
            </Button>
          }
        >
          <div className="space-y-3">
            <div className="grid gap-2.5 sm:grid-cols-2">
              <Field label="Tool name">
                <TextInput
                  value={toolDrawer.name}
                  onChange={(event) => setToolDrawer({ ...toolDrawer, name: event.target.value })}
                />
              </Field>
              <Field label="Category">
                <TextInput
                  value={toolDrawer.category}
                  onChange={(event) =>
                    setToolDrawer({ ...toolDrawer, category: event.target.value })
                  }
                />
              </Field>
              <Field label="Execution method">
                <TextInput
                  value={toolDrawer.executionMethod}
                  onChange={(event) =>
                    setToolDrawer({ ...toolDrawer, executionMethod: event.target.value })
                  }
                />
              </Field>
              <Field label="Endpoint / function reference">
                <TextInput
                  value={toolDrawer.endpointRef}
                  onChange={(event) =>
                    setToolDrawer({ ...toolDrawer, endpointRef: event.target.value })
                  }
                />
              </Field>
              <Field label="Credential reference">
                <TextInput
                  value={toolDrawer.credentialRef}
                  onChange={(event) =>
                    setToolDrawer({ ...toolDrawer, credentialRef: event.target.value })
                  }
                  placeholder="vault://…"
                />
              </Field>
              <Field label="Timeout (ms)">
                <TextInput
                  type="number"
                  value={String(toolDrawer.timeoutMs)}
                  onChange={(event) =>
                    setToolDrawer({ ...toolDrawer, timeoutMs: Number(event.target.value) || 0 })
                  }
                />
              </Field>
            </div>

            <div className="grid gap-2 sm:grid-cols-2">
              <div className="rounded-lg border border-line bg-elevated/30 p-2.5">
                <Toggle
                  compact={false}
                  checked={toolDrawer.humanApproval}
                  onChange={(checked) => setToolDrawer({ ...toolDrawer, humanApproval: checked })}
                  label="Human approval required"
                  hint="Pauses at a gate before execution."
                />
              </div>
              <div className="rounded-lg border border-line bg-elevated/30 p-2.5">
                <Toggle
                  compact={false}
                  checked={toolDrawer.sandbox}
                  onChange={(checked) => setToolDrawer({ ...toolDrawer, sandbox: checked })}
                  label="Run in sandbox"
                  hint="Isolated container with no host access."
                />
              </div>
            </div>

            <Field label="Input schema">
              <TextArea
                rows={3}
                value={toolDrawer.inputSchema}
                onChange={(event) =>
                  setToolDrawer({ ...toolDrawer, inputSchema: event.target.value })
                }
                className="font-mono text-[10px]"
              />
            </Field>

            <div>
              <p className="mb-1 text-[10px] font-medium uppercase tracking-[0.08em] text-subtle">
                Allowed agents ({toolDrawer.allowedAgentIds.length})
              </p>
              <div className="flex max-h-[140px] flex-wrap gap-1 overflow-y-auto">
                {config.agents.map((agent) => {
                  const assigned = toolDrawer.allowedAgentIds.includes(agent.id);
                  return (
                    <button
                      key={agent.id}
                      type="button"
                      onClick={() =>
                        setToolDrawer({
                          ...toolDrawer,
                          allowedAgentIds: assigned
                            ? toolDrawer.allowedAgentIds.filter((id) => id !== agent.id)
                            : [...toolDrawer.allowedAgentIds, agent.id],
                        })
                      }
                      aria-pressed={assigned}
                      className={cn(
                        "rounded border px-1.5 py-0.5 text-[9px] transition-colors",
                        assigned
                          ? "border-brand bg-brand-soft text-brand"
                          : "border-line bg-elevated/50 text-subtle hover:text-ink",
                      )}
                    >
                      {agent.name}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </ConfigDrawer>
      ) : null}

      {providerDrawer ? (
        <ConfigDrawer
          open
          onClose={() => setProviderDrawer(null)}
          title={providerDrawer.name}
          subtitle="Credentials are referenced from the vault — no secret values are stored here."
          width={560}
          footer={
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                update(
                  "providers",
                  (rows) =>
                    rows.map((row) => (row.id === providerDrawer.id ? providerDrawer : row)),
                  {
                    action: "Provider configuration updated",
                    resourceType: "Provider",
                    resourceId: providerDrawer.name,
                    origin: "Admin · AI Providers",
                  },
                );
                setProviderDrawer(null);
              }}
            >
              <Icon name="save" className="h-3.5 w-3.5" />
              Save provider
            </Button>
          }
        >
          <div className="space-y-3">
            <div className="grid gap-2.5 sm:grid-cols-2">
              <Field label="Provider name">
                <TextInput
                  value={providerDrawer.name}
                  onChange={(event) =>
                    setProviderDrawer({ ...providerDrawer, name: event.target.value })
                  }
                />
              </Field>
              <Field label="Provider type">
                <Select
                  value={providerDrawer.type}
                  onChange={(value) =>
                    setProviderDrawer({
                      ...providerDrawer,
                      type: value as AiProvider["type"],
                    })
                  }
                  options={["openai", "anthropic", "google", "azure", "bedrock", "custom"].map(
                    (item) => ({ value: item, label: item }),
                  )}
                  ariaLabel="Provider type"
                />
              </Field>
              <Field label="API base URL" className="sm:col-span-2">
                <TextInput
                  value={providerDrawer.baseUrl}
                  onChange={(event) =>
                    setProviderDrawer({ ...providerDrawer, baseUrl: event.target.value })
                  }
                />
              </Field>
              <Field label="Credential reference" className="sm:col-span-2">
                <TextInput
                  value={providerDrawer.credentialRef}
                  onChange={(event) =>
                    setProviderDrawer({ ...providerDrawer, credentialRef: event.target.value })
                  }
                />
              </Field>
              <Field label="Default model">
                <TextInput
                  value={providerDrawer.defaultModel}
                  onChange={(event) =>
                    setProviderDrawer({ ...providerDrawer, defaultModel: event.target.value })
                  }
                />
              </Field>
              <Field label="Fallback model">
                <TextInput
                  value={providerDrawer.fallbackModel}
                  onChange={(event) =>
                    setProviderDrawer({ ...providerDrawer, fallbackModel: event.target.value })
                  }
                />
              </Field>
              <Field label="Request timeout (ms)">
                <TextInput
                  type="number"
                  value={String(providerDrawer.requestTimeoutMs)}
                  onChange={(event) =>
                    setProviderDrawer({
                      ...providerDrawer,
                      requestTimeoutMs: Number(event.target.value) || 0,
                    })
                  }
                />
              </Field>
              <Field label="Rate limit (req/min)">
                <TextInput
                  type="number"
                  value={String(providerDrawer.rateLimitPerMinute)}
                  onChange={(event) =>
                    setProviderDrawer({
                      ...providerDrawer,
                      rateLimitPerMinute: Number(event.target.value) || 0,
                    })
                  }
                />
              </Field>
              <Field label="Monthly budget (USD)">
                <TextInput
                  type="number"
                  value={String(providerDrawer.monthlyBudgetUsd)}
                  onChange={(event) =>
                    setProviderDrawer({
                      ...providerDrawer,
                      monthlyBudgetUsd: Number(event.target.value) || 0,
                    })
                  }
                />
              </Field>
              <Field label="Organisation ID">
                <TextInput
                  value={providerDrawer.organisationId}
                  onChange={(event) =>
                    setProviderDrawer({ ...providerDrawer, organisationId: event.target.value })
                  }
                />
              </Field>
            </div>
            <p className="rounded-lg border border-warn/25 bg-warn-soft px-2.5 py-2 text-[9.5px] leading-relaxed text-muted">
              Connection status is reported by the backend health check. Testing here runs a
              read-only probe and never returns credential material.
            </p>
          </div>
        </ConfigDrawer>
      ) : null}

      {mcpDrawer ? (
        <ConfigDrawer
          open
          onClose={() => setMcpDrawer(null)}
          title={mcpDrawer.name || "Connect MCP server"}
          subtitle="Transport, authentication and tool allowlist"
          width={560}
          footer={
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                const exists = config.mcpServers.some((row) => row.id === mcpDrawer.id);
                update(
                  "mcpServers",
                  (rows) =>
                    exists
                      ? rows.map((row) => (row.id === mcpDrawer.id ? mcpDrawer : row))
                      : [{ ...mcpDrawer, health: "unknown" }, ...rows],
                  {
                    action: exists ? "MCP server updated" : "MCP server connected",
                    resourceType: "McpServer",
                    resourceId: mcpDrawer.name,
                    origin: "Admin · MCP Servers",
                  },
                );
                setMcpDrawer(null);
              }}
              disabled={!mcpDrawer.name.trim()}
            >
              <Icon name="save" className="h-3.5 w-3.5" />
              Save server
            </Button>
          }
        >
          <div className="space-y-3">
            <Field label="Server name" required>
              <TextInput
                value={mcpDrawer.name}
                onChange={(event) => setMcpDrawer({ ...mcpDrawer, name: event.target.value })}
              />
            </Field>
            <Field label="Description">
              <TextInput
                value={mcpDrawer.description}
                onChange={(event) =>
                  setMcpDrawer({ ...mcpDrawer, description: event.target.value })
                }
              />
            </Field>
            <div className="grid gap-2.5 sm:grid-cols-2">
              <Field label="Transport">
                <Select
                  value={mcpDrawer.transport}
                  onChange={(value) =>
                    setMcpDrawer({ ...mcpDrawer, transport: value as McpServer["transport"] })
                  }
                  options={[
                    { value: "stdio", label: "stdio" },
                    { value: "sse", label: "SSE" },
                    { value: "streamable-http", label: "Streamable HTTP" },
                  ]}
                  ariaLabel="MCP transport"
                />
              </Field>
              <Field label="Connection timeout (ms)">
                <TextInput
                  type="number"
                  value={String(mcpDrawer.connectionTimeoutMs)}
                  onChange={(event) =>
                    setMcpDrawer({
                      ...mcpDrawer,
                      connectionTimeoutMs: Number(event.target.value) || 0,
                    })
                  }
                />
              </Field>
            </div>
            <Field label="Server URL / approved command">
              <TextInput
                value={mcpDrawer.endpoint}
                onChange={(event) =>
                  setMcpDrawer({ ...mcpDrawer, endpoint: event.target.value })
                }
              />
            </Field>
            <Field label="Arguments">
              <TextInput
                value={mcpDrawer.args}
                onChange={(event) => setMcpDrawer({ ...mcpDrawer, args: event.target.value })}
              />
            </Field>
            <Field label="Environment variable references">
              <TextInput
                value={mcpDrawer.envRefs.join(", ")}
                onChange={(event) =>
                  setMcpDrawer({
                    ...mcpDrawer,
                    envRefs: event.target.value
                      .split(",")
                      .map((item) => item.trim())
                      .filter(Boolean),
                  })
                }
                placeholder="MCP_TOKEN, MCP_CONTEXT"
              />
            </Field>
            <Field label="Allowed tools (comma separated)">
              <TextInput
                value={mcpDrawer.allowedTools.join(", ")}
                onChange={(event) =>
                  setMcpDrawer({
                    ...mcpDrawer,
                    allowedTools: event.target.value
                      .split(",")
                      .map((item) => item.trim())
                      .filter(Boolean),
                  })
                }
              />
            </Field>
          </div>
        </ConfigDrawer>
      ) : null}

      {kbDrawer ? (
        <ConfigDrawer
          open
          onClose={() => setKnowledgeDrawer(null)}
          title={kbDrawer.name}
          subtitle="Indexing, retrieval and access"
          width={560}
          footer={
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                update(
                  "knowledge",
                  (rows) => rows.map((row) => (row.id === kbDrawer.id ? kbDrawer : row)),
                  {
                    action: "Knowledge source updated",
                    resourceType: "KnowledgeSource",
                    resourceId: kbDrawer.name,
                    origin: "Admin · Knowledge Sources",
                  },
                );
                setKnowledgeDrawer(null);
              }}
            >
              <Icon name="save" className="h-3.5 w-3.5" />
              Save source
            </Button>
          }
        >
          <div className="space-y-3">
            <Field label="Source name">
              <TextInput
                value={kbDrawer.name}
                onChange={(event) => setKnowledgeDrawer({ ...kbDrawer, name: event.target.value })}
              />
            </Field>
            <Field label="Location">
              <TextInput
                value={kbDrawer.location}
                onChange={(event) => setKnowledgeDrawer({ ...kbDrawer, location: event.target.value })}
              />
            </Field>
            <div className="grid gap-2.5 sm:grid-cols-2">
              <Field label="Chunk size">
                <TextInput
                  type="number"
                  value={String(kbDrawer.chunkSize)}
                  onChange={(event) =>
                    setKnowledgeDrawer({ ...kbDrawer, chunkSize: Number(event.target.value) || 0 })
                  }
                />
              </Field>
              <Field label="Embedding model">
                <Select
                  value={kbDrawer.embeddingModelId}
                  onChange={(value) => setKnowledgeDrawer({ ...kbDrawer, embeddingModelId: value })}
                  options={config.models
                    .filter((model) => model.category === "embedding")
                    .map((model) => ({ value: model.id, label: model.name }))}
                  ariaLabel="Embedding model"
                />
              </Field>
              <Field label="Refresh frequency">
                <TextInput
                  value={kbDrawer.refreshFrequency}
                  onChange={(event) =>
                    setKnowledgeDrawer({ ...kbDrawer, refreshFrequency: event.target.value })
                  }
                />
              </Field>
              <Field label="Access permissions">
                <TextInput
                  value={kbDrawer.accessPermissions}
                  onChange={(event) =>
                    setKnowledgeDrawer({ ...kbDrawer, accessPermissions: event.target.value })
                  }
                />
              </Field>
            </div>
            <Field label="Retrieval configuration">
              <TextInput
                value={kbDrawer.retrieval}
                onChange={(event) => setKnowledgeDrawer({ ...kbDrawer, retrieval: event.target.value })}
              />
            </Field>
          </div>
        </ConfigDrawer>
      ) : null}

      {templateDetail ? (
        <ConfigDrawer
          open
          onClose={() => setTemplateDetail(null)}
          title={
            agentTemplates.find((template) => template.id === templateDetail)?.name ??
            "Template"
          }
          subtitle="Predefined instructions, tools and execution policy"
          width={560}
          footer={
            <Link
              href={`/agents/register?template=${templateDetail}`}
              className="inline-flex h-7 items-center gap-1.5 rounded-lg bg-brand px-2.5 text-[12px] font-medium text-white transition-colors hover:bg-brand-strong"
            >
              <Icon name="plus" className="h-3.5 w-3.5" />
              Use template
            </Link>
          }
        >
          {(() => {
            const template = agentTemplates.find((item) => item.id === templateDetail);
            if (!template) return null;
            return (
              <div className="space-y-3">
                <p className="text-[11px] leading-relaxed text-muted">{template.description}</p>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    ["Agent type", template.agentType],
                    ["SDLC phase", template.sdlcPhase],
                    ["Category", template.category],
                    ["Recommended model", template.model],
                  ].map(([label, value]) => (
                    <div
                      key={label}
                      className="rounded-lg border border-line bg-elevated/30 px-2.5 py-2"
                    >
                      <p className="text-[9px] uppercase tracking-wide text-subtle">{label}</p>
                      <p className="mt-0.5 truncate text-[10.5px] font-medium text-ink">
                        {value}
                      </p>
                    </div>
                  ))}
                </div>
                <div>
                  <p className="nf-eyebrow">System instructions</p>
                  <p className="mt-1 rounded-lg border border-line bg-elevated/30 px-2.5 py-2 text-[10px] leading-relaxed text-muted">
                    {template.prompt}
                  </p>
                </div>
                <div className="flex flex-wrap gap-1">
                  {template.tools.map((tool) => (
                    <span
                      key={tool}
                      className="rounded border border-line bg-surface px-1.5 py-0.5 font-mono text-[9px] text-subtle"
                    >
                      {tool}
                    </span>
                  ))}
                </div>
              </div>
            );
          })()}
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
