"use client";

import { useMemo, useState } from "react";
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
import type { Credential, Integration } from "../config/types";

type SubTab =
  | "all"
  | "Source Control"
  | "CI/CD"
  | "Project Management"
  | "Cloud & Hosting"
  | "Communication"
  | "Custom"
  | "credentials";

const subTabs: { id: SubTab; label: string }[] = [
  { id: "all", label: "All Integrations" },
  { id: "Source Control", label: "Source Control" },
  { id: "CI/CD", label: "CI/CD" },
  { id: "Project Management", label: "Project Management" },
  { id: "Cloud & Hosting", label: "Cloud Providers" },
  { id: "Communication", label: "Communication" },
  { id: "Custom", label: "Custom" },
  { id: "credentials", label: "Credentials" },
];

const catalogue = [
  { provider: "GitHub", category: "Source Control", icon: "github" },
  { provider: "GitLab", category: "Source Control", icon: "git-branch" },
  { provider: "Bitbucket", category: "Source Control", icon: "git-branch" },
  { provider: "Azure Repos", category: "Source Control", icon: "git-branch" },
  { provider: "GitHub Actions", category: "CI/CD", icon: "play" },
  { provider: "Jenkins", category: "CI/CD", icon: "server" },
  { provider: "GitLab CI/CD", category: "CI/CD", icon: "play" },
  { provider: "Azure DevOps", category: "CI/CD", icon: "layers" },
  { provider: "Jira", category: "Project Management", icon: "list-checks" },
  { provider: "Azure Boards", category: "Project Management", icon: "list" },
  { provider: "Linear", category: "Project Management", icon: "layers" },
  { provider: "AWS", category: "Cloud & Hosting", icon: "cloud" },
  { provider: "Microsoft Azure", category: "Cloud & Hosting", icon: "cloud" },
  { provider: "Google Cloud", category: "Cloud & Hosting", icon: "cloud" },
  { provider: "Cloudflare Pages", category: "Cloud & Hosting", icon: "globe" },
  { provider: "Netlify", category: "Cloud & Hosting", icon: "globe" },
  { provider: "Vercel", category: "Cloud & Hosting", icon: "globe" },
  { provider: "Render", category: "Cloud & Hosting", icon: "server" },
  { provider: "Microsoft Teams", category: "Communication", icon: "users" },
  { provider: "Slack", category: "Communication", icon: "mail" },
  { provider: "Email", category: "Communication", icon: "mail" },
  { provider: "Webhooks", category: "Communication", icon: "zap" },
];

export function IntegrationsTab() {
  const { config, update, audit } = useAdminConfig();
  const [tab, setTab] = useState<SubTab>("all");
  const [drawer, setDrawer] = useState<Integration | null>(null);
  const [credDrawer, setCredDrawer] = useState<Credential | null>(null);
  const [testing, setTesting] = useState<string | null>(null);
  const [syncing, setSyncing] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<{
    title: string;
    detail: string;
    action: () => void;
    label: string;
  } | null>(null);

  const filtered = useMemo(() => {
    if (tab === "all" || tab === "credentials") return config.integrations;
    return config.integrations.filter((row) => row.category === tab);
  }, [config.integrations, tab]);

  const rows = filtered;
  const connected = rows.filter((row) => row.status === "connected").length;

  const integrationColumns: Column<Integration>[] = [
    {
      key: "integration",
      label: "Integration",
      width: "26%",
      render: (row) => (
        <span className="flex min-w-0 items-center gap-2">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-brand/20 bg-brand-soft text-brand">
            <Icon name="link" className="h-3 w-3" />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-[10.5px] font-medium text-ink">
              {row.name}
            </span>
            <span className="block truncate text-[9px] text-subtle">{row.provider}</span>
          </span>
        </span>
      ),
      sortValue: (row) => row.name,
      searchValue: (row) => `${row.name} ${row.provider} ${row.organisation}`,
    },
    {
      key: "category",
      label: "Category",
      width: "16%",
      render: (row) => <span className="truncate text-[9.5px]">{row.category}</span>,
      sortValue: (row) => row.category,
      searchValue: (row) => row.category,
      hideBelow: "lg",
    },
    {
      key: "resource",
      label: "Resource",
      width: "18%",
      render: (row) => (
        <span className="truncate font-mono text-[9px]">{row.resource}</span>
      ),
      hideBelow: "md",
    },
    {
      key: "sync",
      label: "Last sync",
      width: "14%",
      render: (row) => <span className="truncate text-[9px] text-subtle">{row.lastSync}</span>,
      sortValue: (row) => row.lastSync,
      hideBelow: "xl",
    },
    {
      key: "status",
      label: "Status",
      width: "12%",
      render: (row) => <StatusPill status={row.status} />,
      sortValue: (row) => row.status,
      searchValue: (row) => row.status,
    },
  ];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">
            Integrations
          </h2>
          <p className="mt-0.5 text-[11.5px] text-muted">
            Connect source control, CI/CD, planning, cloud and communication systems.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <Button size="sm" onClick={() => setTab("credentials")}>
            <Icon name="lock" className="h-3.5 w-3.5" />
            Credentials
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() =>
              setDrawer({
                id: `int-${Date.now()}`,
                name: "",
                provider: "GitHub",
                category: "Source Control",
                baseUrl: "https://api.github.com",
                organisation: "",
                resource: "",
                authType: "pat",
                credentialRef: "",
                scopes: [],
                projectIds: ["customer-portal"],
                environments: ["development"],
                timeoutMs: 15000,
                retryPolicy: "3 retries",
                syncFrequency: "On push",
                webhook: "",
                lastSync: "Never",
                status: "unverified",
                enabled: false,
              })
            }
          >
            <Icon name="plus" className="h-3.5 w-3.5" />
            Connect Integration
          </Button>
        </div>
      </div>

      <div className="nf-card overflow-hidden">
        <SubTabs
          ariaLabel="Integration categories"
          tabs={subTabs.map((item) => ({
            ...item,
            count:
              item.id === "credentials"
                ? config.credentials.length
                : item.id === "all"
                  ? config.integrations.length
                  : config.integrations.filter((row) => row.category === item.id).length,
          }))}
          active={tab}
          onChange={setTab}
          className="px-3 pt-1"
        />

        {tab !== "credentials" ? (
          <ManagementTable
            rows={rows}
            columns={integrationColumns}
            searchPlaceholder="Search integrations…"
            emptyTitle="No integrations in this category"
            emptyDetail="Connect a provider to make it available to agents and deployments."
            onRowClick={(row) => setDrawer({ ...row })}
            actions={[
              { label: "Configure", icon: "settings", onClick: (row) => setDrawer({ ...row }) },
              {
                label: "Test connection",
                icon: "activity",
                onClick: (row) => {
                  setTesting(row.id);
                  window.setTimeout(() => {
                    setTesting(null);
                    // Never claim success: health is reported by the backend.
                    audit({
                      action: "Connection test requested",
                      resourceType: "Integration",
                      resourceId: row.name,
                      origin: "Admin · Integrations",
                      updated: "Awaiting provider response",
                      result: "success",
                    });
                  }, 1200);
                },
              },
              {
                label: "Synchronise",
                icon: "refresh",
                hidden: (row) => row.status !== "connected",
                onClick: (row) => {
                  setSyncing(row.id);
                  window.setTimeout(() => {
                    setSyncing(null);
                    update(
                      "integrations",
                      (rows) => rows.map((item) => (item.id === row.id ? { ...item, lastSync: "Just now" } : item)),
                      {
                        action: "Integration synchronised",
                        resourceType: "Integration",
                        resourceId: row.name,
                        origin: "Admin · Integrations",
                      },
                    );
                  }, 900);
                },
              },
              {
                label: "Disconnect",
                icon: "x",
                danger: true,
                hidden: (row) => row.status === "disconnected",
                onClick: (row) =>
                  setConfirm({
                    title: `Disconnect ${row.name}?`,
                    detail:
                      "Agents and pipelines that depend on this integration will fail at their next call. Credentials are retained in the vault until revoked.",
                    label: "Disconnect",
                    action: () =>
                      update(
                        "integrations",
                        (rows) =>
                          rows.map((item) =>
                            item.id === row.id
                              ? { ...item, status: "disconnected", enabled: false }
                              : item,
                          ),
                        {
                          action: "Integration disconnected",
                          resourceType: "Integration",
                          resourceId: row.name,
                          origin: "Admin · Integrations",
                        },
                      ),
                  }),
              },
              {
                label: "Reconnect",
                icon: "check-circle",
                hidden: (row) => row.status !== "disconnected",
                onClick: (row) =>
                  update(
                    "integrations",
                    (rows) =>
                      rows.map((item) =>
                        item.id === row.id
                          ? { ...item, status: "unverified", enabled: true }
                          : item,
                      ),
                    {
                      action: "Integration reconnected",
                      resourceType: "Integration",
                      resourceId: row.name,
                      origin: "Admin · Integrations",
                      updated: "Pending verification",
                    },
                  ),
              },
            ]}
            toolbarExtra={
              <span className="text-[9.5px] text-subtle">
                {testing
                  ? "Testing connection…"
                  : syncing
                    ? "Synchronising…"
                    : `${connected} of ${rows.length} connected`}
              </span>
            }
          />
        ) : (
          <div className="space-y-2 p-3">
            <ProtectedNote>
              Secret values are never returned to the browser. Entries below reference the vault;
              rotation and revocation happen there.
            </ProtectedNote>
            <ManagementTable
              rows={config.credentials}
              columns={[
                {
                  key: "cred",
                  label: "Credential",
                  width: "26%",
                  render: (row) => (
                    <span className="min-w-0">
                      <span className="block truncate text-[10.5px] font-medium text-ink">
                        {row.name}
                      </span>
                      <span className="block truncate font-mono text-[8.5px] text-subtle">
                        {row.secretRef}
                      </span>
                    </span>
                  ),
                  sortValue: (row) => row.name,
                  searchValue: (row) => `${row.name} ${row.secretRef} ${row.type}`,
                },
                {
                  key: "integration",
                  label: "Integration",
                  width: "18%",
                  render: (row) =>
                    config.integrations.find((item) => item.id === row.integrationId)?.name ?? "—",
                  hideBelow: "md",
                },
                {
                  key: "rotation",
                  label: "Rotation",
                  width: "16%",
                  render: (row) => (
                    <span className="truncate text-[9.5px]">
                      {row.rotationPolicy} · {row.lastRotated}
                    </span>
                  ),
                  hideBelow: "lg",
                },
                {
                  key: "expiry",
                  label: "Expires",
                  width: "12%",
                  render: (row) => (
                    <span className="truncate font-mono text-[9px]">{row.expiresAt}</span>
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
              ]}
              pageSize={6}
              actions={[
                { label: "Configure", icon: "settings", onClick: (row) => setCredDrawer({ ...row }) },
                {
                  label: "Rotate now",
                  icon: "refresh",
                  hidden: (row) => row.status === "revoked",
                  onClick: (row) =>
                    setConfirm({
                      title: `Rotate ${row.name}?`,
                      detail:
                        "A rotation request is queued in the vault. The new secret is issued to allowed services only; the value never reaches this UI.",
                      label: "Queue rotation",
                      action: () =>
                        update(
                          "credentials",
                          (rows) =>
                            rows.map((item) =>
                              item.id === row.id
                                ? { ...item, lastRotated: "Just now", status: "active" }
                                : item,
                            ),
                          {
                            action: "Credential rotation queued",
                            resourceType: "Credential",
                            resourceId: row.name,
                            origin: "Admin · Credentials",
                          },
                        ),
                    }),
                },
                {
                  label: "Revoke",
                  icon: "x",
                  danger: true,
                  hidden: (row) => row.status === "revoked",
                  onClick: (row) =>
                    setConfirm({
                      title: `Revoke ${row.name}?`,
                      detail:
                        "Revocation is immediate. Integrations using this credential will stop working until a new secret is issued.",
                      label: "Revoke credential",
                      action: () =>
                        update(
                          "credentials",
                          (rows) =>
                            rows.map((item) =>
                              item.id === row.id ? { ...item, status: "revoked" } : item,
                            ),
                          {
                            action: "Credential revoked",
                            resourceType: "Credential",
                            resourceId: row.name,
                            origin: "Admin · Credentials",
                          },
                        ),
                    }),
                },
              ]}
            />
          </div>
        )}
      </div>

      {tab !== "credentials" && (tab === "all" || tab === "Source Control") ? (
        <AdminPanel
          icon="layers"
          title="Provider catalogue"
          subtitle="Supported integrations that are not yet connected"
        >
          <div className="flex flex-wrap gap-1.5">
            {catalogue.map((item) => {
              const isConnected = config.integrations.some(
                (row) => row.provider === item.provider,
              );
              return (
                <button
                  key={item.provider}
                  type="button"
                  onClick={() => {
                    if (isConnected) return;
                    setDrawer({
                      id: `int-${Date.now()}`,
                      name: item.provider,
                      provider: item.provider,
                      category: item.category as Integration["category"],
                      baseUrl: "",
                      organisation: "",
                      resource: "",
                      authType: "pat",
                      credentialRef: "",
                      scopes: [],
                      projectIds: ["customer-portal"],
                      environments: ["development"],
                      timeoutMs: 15000,
                      retryPolicy: "3 retries",
                      syncFrequency: "On event",
                      webhook: "",
                      lastSync: "Never",
                      status: "unverified",
                      enabled: false,
                    });
                  }}
                  disabled={isConnected}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-lg border px-2 py-1 text-[9.5px] transition-colors",
                    isConnected
                      ? "border-success/25 bg-success-soft text-success"
                      : "border-line bg-elevated/40 text-muted hover:border-brand/40 hover:text-ink",
                  )}
                >
                  <Icon name={item.icon} className="h-3 w-3" />
                  {item.provider}
                  {isConnected ? <Icon name="check" className="h-2.5 w-2.5" /> : null}
                </button>
              );
            })}
          </div>
        </AdminPanel>
      ) : null}

      {drawer ? (
        <ConfigDrawer
          open
          onClose={() => setDrawer(null)}
          title={drawer.name || "Connect integration"}
          subtitle="Credentials are referenced from the vault"
          width={600}
          footer={
            <Button
              variant="primary"
              size="sm"
              disabled={!drawer.name.trim() || !drawer.credentialRef.trim()}
              onClick={() => {
                const exists = config.integrations.some((row) => row.id === drawer.id);
                update(
                  "integrations",
                  (rows) =>
                    exists
                      ? rows.map((row) => (row.id === drawer.id ? drawer : row))
                      : [drawer, ...rows],
                  {
                    action: exists ? "Integration updated" : "Integration connected",
                    resourceType: "Integration",
                    resourceId: drawer.name,
                    origin: "Admin · Integrations",
                    updated: drawer.credentialRef,
                  },
                );
                setDrawer(null);
              }}
            >
              <Icon name="save" className="h-3.5 w-3.5" />
              Save integration
            </Button>
          }
        >
          <div className="space-y-3">
            <div className="grid gap-2.5 sm:grid-cols-2">
              <Field label="Integration name" required>
                <TextInput
                  value={drawer.name}
                  onChange={(event) => setDrawer({ ...drawer, name: event.target.value })}
                />
              </Field>
              <Field label="Provider">
                <Select
                  value={drawer.provider}
                  onChange={(value) => setDrawer({ ...drawer, provider: value })}
                  options={catalogue.map((item) => ({ value: item.provider, label: item.provider }))}
                  ariaLabel="Integration provider"
                />
              </Field>
              <Field label="Category">
                <Select
                  value={drawer.category}
                  onChange={(value) =>
                    setDrawer({ ...drawer, category: value as Integration["category"] })
                  }
                  options={[
                    "Source Control",
                    "CI/CD",
                    "Project Management",
                    "Cloud & Hosting",
                    "Communication",
                    "Custom",
                  ].map((item) => ({ value: item, label: item }))}
                  ariaLabel="Integration category"
                />
              </Field>
              <Field label="Authentication type">
                <Select
                  value={drawer.authType}
                  onChange={(value) =>
                    setDrawer({ ...drawer, authType: value as Integration["authType"] })
                  }
                  options={[
                    { value: "oauth", label: "OAuth 2.0" },
                    { value: "pat", label: "Personal access token" },
                    { value: "app", label: "App installation" },
                    { value: "basic", label: "Basic auth" },
                    { value: "ssh", label: "SSH key" },
                  ]}
                  ariaLabel="Authentication type"
                />
              </Field>
              <Field label="Base URL" className="sm:col-span-2">
                <TextInput
                  value={drawer.baseUrl}
                  onChange={(event) => setDrawer({ ...drawer, baseUrl: event.target.value })}
                  placeholder="https://api.example.com"
                />
              </Field>
              <Field label="Organisation / account">
                <TextInput
                  value={drawer.organisation}
                  onChange={(event) =>
                    setDrawer({ ...drawer, organisation: event.target.value })
                  }
                />
              </Field>
              <Field label="Repository / resource">
                <TextInput
                  value={drawer.resource}
                  onChange={(event) => setDrawer({ ...drawer, resource: event.target.value })}
                />
              </Field>
              <Field label="Credential reference" required className="sm:col-span-2">
                <TextInput
                  value={drawer.credentialRef}
                  onChange={(event) =>
                    setDrawer({ ...drawer, credentialRef: event.target.value })
                  }
                  placeholder="vault://integrations/…"
                />
              </Field>
              <Field label="OAuth scopes (comma separated)" className="sm:col-span-2">
                <TextInput
                  value={drawer.scopes.join(", ")}
                  onChange={(event) =>
                    setDrawer({
                      ...drawer,
                      scopes: event.target.value
                        .split(",")
                        .map((item) => item.trim())
                        .filter(Boolean),
                    })
                  }
                />
              </Field>
              <Field label="Sync frequency">
                <TextInput
                  value={drawer.syncFrequency}
                  onChange={(event) =>
                    setDrawer({ ...drawer, syncFrequency: event.target.value })
                  }
                />
              </Field>
              <Field label="Webhook path">
                <TextInput
                  value={drawer.webhook}
                  onChange={(event) => setDrawer({ ...drawer, webhook: event.target.value })}
                />
              </Field>
            </div>

            <div className="rounded-lg border border-line bg-elevated/30 p-2.5">
              <Toggle
                compact={false}
                checked={drawer.enabled}
                onChange={(checked) => setDrawer({ ...drawer, enabled: checked })}
                label="Integration enabled"
                hint="Disabled integrations stay configured but are skipped at runtime."
              />
            </div>

            <p className="rounded-lg border border-warn/25 bg-warn-soft px-2.5 py-2 text-[9.5px] leading-relaxed text-muted">
              Saving records the configuration only. Connection status is verified by the backend
              probe — this screen never reports a live connection it has not confirmed.
            </p>
          </div>
        </ConfigDrawer>
      ) : null}

      {credDrawer ? (
        <ConfigDrawer
          open
          onClose={() => setCredDrawer(null)}
          title={credDrawer.name}
          subtitle="Metadata only — the secret stays in the vault"
          width={520}
          footer={
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                update(
                  "credentials",
                  (rows) => rows.map((row) => (row.id === credDrawer.id ? credDrawer : row)),
                  {
                    action: "Credential metadata updated",
                    resourceType: "Credential",
                    resourceId: credDrawer.name,
                    origin: "Admin · Credentials",
                  },
                );
                setCredDrawer(null);
              }}
            >
              <Icon name="save" className="h-3.5 w-3.5" />
              Save credential
            </Button>
          }
        >
          <div className="space-y-3">
            <Field label="Credential name">
              <TextInput
                value={credDrawer.name}
                onChange={(event) => setCredDrawer({ ...credDrawer, name: event.target.value })}
              />
            </Field>
            <Field label="Secret reference">
              <TextInput
                value={credDrawer.secretRef}
                onChange={(event) =>
                  setCredDrawer({ ...credDrawer, secretRef: event.target.value })
                }
              />
            </Field>
            <div className="grid gap-2.5 sm:grid-cols-2">
              <Field label="Rotation policy">
                <TextInput
                  value={credDrawer.rotationPolicy}
                  onChange={(event) =>
                    setCredDrawer({ ...credDrawer, rotationPolicy: event.target.value })
                  }
                />
              </Field>
              <Field label="Expiry date">
                <TextInput
                  value={credDrawer.expiresAt}
                  onChange={(event) =>
                    setCredDrawer({ ...credDrawer, expiresAt: event.target.value })
                  }
                />
              </Field>
            </div>
            <div className="rounded-lg border border-line bg-elevated/30 px-2.5 py-2">
              <p className="text-[9px] uppercase tracking-wide text-subtle">Allowed environments</p>
              <p className="mt-0.5 text-[10.5px] text-ink">
                {credDrawer.allowedEnvironments.join(", ") || "None"}
              </p>
            </div>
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
        confirmLabel={confirm?.label ?? "Confirm"}
        danger
      />
    </div>
  );
}
