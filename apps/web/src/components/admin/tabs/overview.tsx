"use client";

import { Icon } from "@/components/ui/icon";
import { Badge } from "@/components/ui/badge";
import {
  AdminKpi,
  AdminPanel,
  AdminLink,
  StatusPill,
} from "../ui/admin-ui";
import { useAdminConfig } from "../config/store";
import type { AdminTabId } from "../config/types";

const managementCards: {
  tab: AdminTabId;
  icon: string;
  title: string;
  detail: string;
}[] = [
  {
    tab: "users",
    icon: "users",
    title: "Users & Access",
    detail: "Manage users, roles, groups and access permissions.",
  },
  {
    tab: "registry",
    icon: "layers",
    title: "Agent & Tool Registry",
    detail: "Manage agent templates, custom agents and tools.",
  },
  {
    tab: "guardrails",
    icon: "shield-check",
    title: "Guardrails & Policies",
    detail: "Define safety rules, execution policies and compliance controls.",
  },
  {
    tab: "integrations",
    icon: "link",
    title: "Integrations",
    detail: "Connect with external systems (Git, Jira, CI/CD, Cloud, etc.).",
  },
  {
    tab: "environments",
    icon: "server",
    title: "Environments",
    detail: "Manage Dev, Test, Staging and Production environments.",
  },
  {
    tab: "settings",
    icon: "settings",
    title: "Platform Settings",
    detail: "Configure organisation settings, model providers and platform controls.",
  },
];

export function AdminOverview({ onNavigate }: { onNavigate: (tab: AdminTabId) => void }) {
  const { config } = useAdminConfig();

  const activeUsers = config.users.filter((user) => user.status === "active").length;
  const activeAgents = config.agents.filter((agent) => agent.status === "active").length;
  const activeGuardrails = config.guardrails.filter((row) => row.status === "active").length;
  const connectedIntegrations = config.integrations.filter((row) => row.status === "connected").length;
  const activeWorkflows = 18;

  const tokenUsage = "12.4M";
  const costEstimate = "$186.50";
  const compliance = 98.7;

  const pendingApprovals = 12;
  const violationsOpen = config.violations.filter((row) => row.resolution === "open").length;

  const services = [
    { label: "Application Services", status: "Online" },
    { label: "Agent Orchestrator", status: "Online" },
    { label: "AI Provider Connectivity", status: "Online" },
    { label: "Database", status: "Online" },
    { label: "Build Service", status: "Online" },
    { label: "Deployment Service", status: "Online" },
    { label: "Storage Service", status: "Online" },
    { label: "API Gateway", status: "Online" },
  ];

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <AdminKpi
          label="Total Users"
          value={String(config.users.length)}
          delta="+12%"
          suffix="vs. last 30 days"
          icon="users"
          tone="brand"
          series={[10, 14, 12, 18, 16, 22, 21, 26, 24, 30]}
          onClick={() => onNavigate("users")}
        />
        <AdminKpi
          label="Registered Agents"
          value={String(config.agents.length)}
          delta="+20%"
          suffix="vs. last 30 days"
          icon="bot"
          tone="success"
          series={[8, 10, 9, 13, 12, 16, 15, 19, 18, 22]}
          onClick={() => onNavigate("registry")}
        />
        <AdminKpi
          label="Registered Tools"
          value={String(config.tools.length)}
          delta="+6%"
          suffix="vs. last 30 days"
          icon="blocks"
          tone="warn"
          series={[6, 7, 7, 9, 8, 10, 9, 12, 11, 14]}
          onClick={() => onNavigate("registry")}
        />
        <AdminKpi
          label="Active Guardrails"
          value={String(activeGuardrails)}
          delta="+27%"
          suffix="vs. last 30 days"
          icon="shield-check"
          tone="info"
          series={[4, 6, 5, 8, 7, 10, 9, 12, 11, 14]}
          onClick={() => onNavigate("guardrails")}
        />
      </div>

      <div className="grid gap-3 xl:grid-cols-[minmax(0,2.1fr)_minmax(0,1fr)]">
        <AdminPanel
          icon="settings"
          title="Platform Management"
          subtitle="Configure and manage core components of NexForge AI."
        >
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {managementCards.map((card) => (
              <button
                key={card.tab}
                type="button"
                onClick={() => onNavigate(card.tab)}
                className="group flex flex-col rounded-xl border border-line bg-elevated/20 p-3 text-left transition-colors hover:border-brand/40 hover:bg-elevated/40"
              >
                <span className="flex items-start justify-between">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-brand/25 bg-brand-soft text-brand">
                    <Icon name={card.icon} className="h-4 w-4" strokeWidth={1.8} />
                  </span>
                  <Icon
                    name="chevron-right"
                    className="h-3.5 w-3.5 text-subtle transition-transform group-hover:translate-x-0.5 group-hover:text-muted"
                  />
                </span>
                <span className="mt-2.5 block text-[12px] font-semibold text-ink">
                  {card.title}
                </span>
                <span className="mt-0.5 block text-[10px] leading-relaxed text-subtle">
                  {card.detail}
                </span>
              </button>
            ))}
          </div>
        </AdminPanel>

        <AdminPanel
          icon="activity"
          title="System Health"
          subtitle="Live service status"
          action={<Badge tone="success" dot>Healthy</Badge>}
        >
          <ul className="divide-y divide-line">
            {services.map((service) => (
              <li key={service.label} className="flex items-center gap-2 py-1.5">
                <Icon name="check-circle" className="h-3 w-3 shrink-0 text-success" />
                <span className="min-w-0 flex-1 truncate text-[10.5px] text-muted">
                  {service.label}
                </span>
                <span className="shrink-0 text-[9.5px] font-medium text-success">
                  {service.status}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-2 grid grid-cols-2 gap-2 border-t border-line pt-2">
            <div className="rounded-lg border border-line bg-elevated/30 px-2 py-1.5">
              <p className="text-[9px] text-subtle">Last health check</p>
              <p className="text-[10.5px] font-medium text-ink">12s ago</p>
            </div>
            <div className="rounded-lg border border-line bg-elevated/30 px-2 py-1.5">
              <p className="text-[9px] text-subtle">System uptime</p>
              <p className="text-[10.5px] font-medium text-ink">99.98% · 90d</p>
            </div>
          </div>
        </AdminPanel>
      </div>

      <div className="grid gap-3 xl:grid-cols-[minmax(0,2.1fr)_minmax(0,1fr)]">
        <AdminPanel
          icon="bar-chart"
          title="Governance & Usage"
          subtitle="Usage, cost and compliance overview for the platform."
        >
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                label: "Token Usage",
                value: tokenUsage,
                delta: "-18%",
                tone: "warn" as const,
                icon: "coins",
              },
              {
                label: "Cost (Est.)",
                value: costEstimate,
                delta: "-22%",
                tone: "success" as const,
                icon: "circle-dollar",
              },
              {
                label: "Policy Compliance",
                value: `${compliance}%`,
                delta: "+1.9 pp",
                tone: "info" as const,
                icon: "shield",
              },
            ].map((tile) => (
              <div
                key={tile.label}
                className="flex items-center gap-2.5 rounded-xl border border-line bg-elevated/20 px-2.5 py-2"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line bg-surface text-brand">
                  <Icon name={tile.icon} className="h-3.5 w-3.5" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[9.5px] text-subtle">{tile.label}</p>
                  <p className="text-[15px] font-semibold leading-tight text-ink tnum">
                    {tile.value}
                  </p>
                  <p className="text-[9px] font-medium text-success">{tile.delta}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-2 grid grid-cols-2 gap-2 border-t border-line pt-2 sm:grid-cols-4">
            {[
              ["Total tokens", tokenUsage],
              ["AI cost", costEstimate],
              ["Infrastructure", "$1,284"],
              ["Budget used", "72%"],
              ["Guardrail violations", String(violationsOpen + 3)],
              ["Pending approvals", String(pendingApprovals)],
              ["Active workflows", String(activeWorkflows)],
              ["Connected integrations", String(connectedIntegrations)],
            ].map(([label, value]) => (
              <div key={label} className="min-w-0">
                <p className="truncate text-[9px] uppercase tracking-wide text-subtle">
                  {label}
                </p>
                <p className="mt-0.5 text-[11px] font-medium text-ink tnum">{value}</p>
              </div>
            ))}
          </div>
        </AdminPanel>

        <AdminPanel
          icon="clipboard-check"
          title="Recent Admin Activity"
          subtitle="Audited configuration changes"
          action={<AdminLink href="/admin?tab=audit">View All</AdminLink>}
          padded={false}
        >
          <ul className="divide-y divide-line border-t border-line">
            {config.audit.slice(0, 5).map((entry) => (
              <li key={entry.id} className="flex items-start gap-2 px-4 py-2">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-line bg-elevated text-subtle">
                  <Icon name="activity" className="h-3 w-3" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[10.5px] font-medium text-ink">
                    {entry.action}
                  </p>
                  <p className="truncate text-[9.5px] text-subtle">
                    {entry.resourceId}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-0.5">
                  <span className="text-[9px] text-subtle">{entry.timestamp}</span>
                  {entry.result !== "success" ? (
                    <StatusPill status={entry.result} />
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </AdminPanel>
      </div>
    </div>
  );
}
