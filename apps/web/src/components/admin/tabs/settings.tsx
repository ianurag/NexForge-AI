"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, TextInput, Select, Toggle, TextArea } from "@/components/projects/wizard/fields";
import { Dialog } from "@/components/workflows/dialog";
import {
  AdminPanel,
  FieldGrid,
  ProtectedNote,
  StatusPill,
  SubTabs,
} from "../ui/admin-ui";
import { ConfirmDialog } from "../ui/management-table";
import { readSecuritySettings, writeSecuritySettings } from "@/lib/auth/service";
import { defaultSecuritySettings } from "@/lib/auth/types";
import type { SecuritySettings } from "@/lib/auth/types";
import { useAdminConfig } from "../config/store";
import type {
  AiDefaults,
  BillingSettings,
  BrandingSettings,
  GeneralSettings,
  MaintenanceSettings,
  ModuleRecord,
  NotificationRule,
  SdlcStage,
  StorageSettings,
} from "../config/types";

type SubTab =
  | "general"
  | "branding"
  | "navigation"
  | "sdlc"
  | "ai"
  | "notifications"
  | "billing"
  | "storage"
  | "maintenance"
  | "security"
  | "versions";

const subTabs: { id: SubTab; label: string }[] = [
  { id: "general", label: "General" },
  { id: "branding", label: "Branding & Appearance" },
  { id: "navigation", label: "Navigation & Modules" },
  { id: "sdlc", label: "SDLC Configuration" },
  { id: "ai", label: "AI & Execution Defaults" },
  { id: "notifications", label: "Notifications" },
  { id: "billing", label: "Billing & Budgets" },
  { id: "storage", label: "Storage & Retention" },
  { id: "maintenance", label: "System Maintenance" },
  { id: "security", label: "Security & Authentication" },
  { id: "versions", label: "Version History" },
];

export function SettingsTab() {
  const { config, update, publish, restore, reset, audit } = useAdminConfig();
  const [tab, setTab] = useState<SubTab>("general");

  const [general, setGeneral] = useState<GeneralSettings>(config.general);
  const [branding, setBranding] = useState<BrandingSettings>(config.branding);
  const [ai, setAi] = useState<AiDefaults>(config.aiDefaults);
  const [billing, setBilling] = useState<BillingSettings>(config.billing);
  const [storage, setStorage] = useState<StorageSettings>(config.storage);
  const [maintenance, setMaintenance] = useState<MaintenanceSettings>(config.maintenance);
  const [security, setSecurity] = useState<SecuritySettings>(() => readSecuritySettings());
  const [stageDrawer, setStageDrawer] = useState<SdlcStage | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [importText, setImportText] = useState("");
  const [importError, setImportError] = useState("");

  const dirty =
    JSON.stringify(general) !== JSON.stringify(config.general) ||
    JSON.stringify(branding) !== JSON.stringify(config.branding) ||
    JSON.stringify(ai) !== JSON.stringify(config.aiDefaults) ||
    JSON.stringify(billing) !== JSON.stringify(config.billing) ||
    JSON.stringify(storage) !== JSON.stringify(config.storage) ||
    JSON.stringify(maintenance) !== JSON.stringify(config.maintenance) ||
    JSON.stringify(security) !== JSON.stringify(readSecuritySettings());

  function saveAll() {
    const changes: string[] = [];
    if (JSON.stringify(general) !== JSON.stringify(config.general)) changes.push("General settings updated");
    if (JSON.stringify(branding) !== JSON.stringify(config.branding)) changes.push("Branding updated");
    if (JSON.stringify(ai) !== JSON.stringify(config.aiDefaults)) changes.push("AI execution defaults updated");
    if (JSON.stringify(billing) !== JSON.stringify(config.billing)) changes.push("Billing settings updated");
    if (JSON.stringify(storage) !== JSON.stringify(config.storage)) changes.push("Storage settings updated");
    if (JSON.stringify(maintenance) !== JSON.stringify(config.maintenance)) changes.push("Maintenance settings updated");
    if (JSON.stringify(security) !== JSON.stringify(readSecuritySettings())) changes.push("Security & authentication updated");

    if (!changes.length) return;

    update("general", () => general, {
      action: "General settings saved",
      resourceType: "Settings",
      resourceId: "general",
      origin: "Admin · Platform Settings",
    });
    update("branding", () => branding, {
      action: "Branding saved",
      resourceType: "Settings",
      resourceId: "branding",
      origin: "Admin · Platform Settings",
    });
    update("aiDefaults", () => ai, {
      action: "AI defaults saved",
      resourceType: "Settings",
      resourceId: "ai-defaults",
      origin: "Admin · Platform Settings",
    });
    update("billing", () => billing, {
      action: "Billing saved",
      resourceType: "Settings",
      resourceId: "billing",
      origin: "Admin · Platform Settings",
    });
    update("storage", () => storage, {
      action: "Storage saved",
      resourceType: "Settings",
      resourceId: "storage",
      origin: "Admin · Platform Settings",
    });
    update("maintenance", () => maintenance, {
      action: "Maintenance settings saved",
      resourceType: "Settings",
      resourceId: "maintenance",
      origin: "Admin · Platform Settings",
    });
    // Security settings are persisted server-side so the session routes and
    // the identity layer share the same policy, then mirrored locally so the
    // provider can render the countdown without a round trip.
    writeSecuritySettings(security);
    void fetch("/api/admin/security", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(security),
    });
    publish("Platform settings", changes);
  }

  function moveModule(module: ModuleRecord, direction: -1 | 1) {
    const ordered = [...config.modules].sort((a, b) => a.order - b.order);
    const index = ordered.findIndex((row) => row.id === module.id);
    const target = index + direction;
    if (target < 0 || target >= ordered.length) return;
    const swap = ordered[target];
    update(
      "modules",
      (rows) =>
        rows.map((row) => {
          if (row.id === module.id) return { ...row, order: swap.order };
          if (row.id === swap.id) return { ...row, order: module.order };
          return row;
        }),
      {
        action: "Navigation order changed",
        resourceType: "Module",
        resourceId: module.name,
        origin: "Admin · Navigation",
        previous: String(module.order),
        updated: String(swap.order),
      },
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">
            Platform Settings
          </h2>
          <p className="mt-0.5 text-[11.5px] text-muted">
            Global configuration for branding, navigation, SDLC stages, defaults and budgets.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <Button size="sm" onClick={() => setExportOpen(true)}>
            <Icon name="download" className="h-3.5 w-3.5" />
            Export
          </Button>
          <Button size="sm" onClick={() => setImportOpen(true)}>
            <Icon name="upload" className="h-3.5 w-3.5" />
            Import
          </Button>
          <Button size="sm" onClick={() => setConfirmReset(true)}>
            <Icon name="refresh" className="h-3.5 w-3.5" />
            Reset
          </Button>
          <Button
            variant="primary"
            size="sm"
            disabled={!dirty}
            onClick={saveAll}
          >
            <Icon name="save" className="h-3.5 w-3.5" />
            {dirty ? "Publish settings" : "Saved"}
          </Button>
        </div>
      </div>

      {dirty ? (
        <div className="flex items-center gap-2 rounded-lg border border-warn/25 bg-warn-soft px-3 py-2">
          <Icon name="alert-triangle" className="h-3.5 w-3.5 shrink-0 text-warn" />
          <p className="text-[10.5px] text-muted">
            You have unsaved configuration changes. Publishing creates a new configuration
            version and records an audit event.
          </p>
        </div>
      ) : null}

      <div className="nf-card overflow-hidden">
        <SubTabs
          ariaLabel="Platform settings sections"
          tabs={subTabs}
          active={tab}
          onChange={setTab}
          className="px-3 pt-1"
        />

        {tab === "general" ? (
          <div className="grid gap-3 p-3 lg:grid-cols-2">
            <AdminPanel icon="settings" title="Organisation" subtitle="Identity and locale">
              <div className="grid gap-2.5 sm:grid-cols-2">
                <Field label="Application name" htmlFor="gen-app-name">
                  <TextInput
                    id="gen-app-name"
                    value={general.appName}
                    onChange={(event) => setGeneral({ ...general, appName: event.target.value })}
                  />
                </Field>
                <Field label="Organisation name" htmlFor="gen-org-name">
                  <TextInput
                    id="gen-org-name"
                    value={general.organisationName}
                    onChange={(event) =>
                      setGeneral({ ...general, organisationName: event.target.value })
                    }
                  />
                </Field>
                <Field label="Organisation logo" htmlFor="gen-logo">
                  <TextInput
                    id="gen-logo"
                    value={branding.logoText}
                    onChange={(event) =>
                      setBranding({ ...branding, logoText: event.target.value })
                    }
                  />
                </Field>
                <Field label="Author / product owner" htmlFor="gen-owner">
                  <TextInput
                    id="gen-owner"
                    value={general.productOwner}
                    onChange={(event) =>
                      setGeneral({ ...general, productOwner: event.target.value })
                    }
                  />
                </Field>
                <Field label="Application description" htmlFor="gen-desc" className="sm:col-span-2">
                  <TextInput
                    id="gen-desc"
                    value={general.appDescription}
                    onChange={(event) =>
                      setGeneral({ ...general, appDescription: event.target.value })
                    }
                  />
                </Field>
                <Field label="Support email" htmlFor="gen-support">
                  <TextInput
                    id="gen-support"
                    value={general.supportEmail}
                    onChange={(event) =>
                      setGeneral({ ...general, supportEmail: event.target.value })
                    }
                  />
                </Field>
                <Field label="Application base URL" htmlFor="gen-base-url">
                  <TextInput
                    id="gen-base-url"
                    value={general.baseUrl}
                    onChange={(event) => setGeneral({ ...general, baseUrl: event.target.value })}
                  />
                </Field>
              </div>
            </AdminPanel>

            <AdminPanel icon="globe" title="Regional" subtitle="Formatting and defaults">
              <div className="grid gap-2.5 sm:grid-cols-2">
                <Field label="Default time zone">
                  <Select
                    value={general.timeZone}
                    onChange={(value) => setGeneral({ ...general, timeZone: value })}
                    options={[
                      "Europe/London",
                      "Europe/Berlin",
                      "America/New_York",
                      "Asia/Singapore",
                      "UTC",
                    ].map((item) => ({ value: item, label: item }))}
                    ariaLabel="Default time zone"
                  />
                </Field>
                <Field label="Default language">
                  <Select
                    value={general.language}
                    onChange={(value) => setGeneral({ ...general, language: value })}
                    options={[
                      { value: "en-GB", label: "English (UK)" },
                      { value: "en-US", label: "English (US)" },
                      { value: "de-DE", label: "Deutsch" },
                      { value: "fr-FR", label: "Français" },
                    ]}
                    ariaLabel="Default language"
                  />
                </Field>
                <Field label="Date format">
                  <Select
                    value={general.dateFormat}
                    onChange={(value) => setGeneral({ ...general, dateFormat: value })}
                    options={["DD MMM YYYY", "MM/DD/YYYY", "YYYY-MM-DD"].map((item) => ({
                      value: item,
                      label: item,
                    }))}
                    ariaLabel="Date format"
                  />
                </Field>
                <Field label="Time format">
                  <Select
                    value={general.timeFormat}
                    onChange={(value) => setGeneral({ ...general, timeFormat: value })}
                    options={[
                      { value: "24-hour", label: "24-hour" },
                      { value: "12-hour", label: "12-hour" },
                    ]}
                    ariaLabel="Time format"
                  />
                </Field>
                <Field label="Default currency">
                  <Select
                    value={general.currency}
                    onChange={(value) => setGeneral({ ...general, currency: value })}
                    options={["USD", "EUR", "GBP", "INR"].map((item) => ({
                      value: item,
                      label: item,
                    }))}
                    ariaLabel="Default currency"
                  />
                </Field>
                <Field label="Default landing page">
                  <Select
                    value={general.landingPage}
                    onChange={(value) => setGeneral({ ...general, landingPage: value })}
                    options={[
                      { value: "/dashboard", label: "Dashboard" },
                      { value: "/projects", label: "Projects" },
                      { value: "/runs", label: "Workflows" },
                      { value: "/reports", label: "Reports" },
                    ]}
                    ariaLabel="Default landing page"
                  />
                </Field>
              </div>
            </AdminPanel>
          </div>
        ) : null}

        {tab === "branding" ? (
          <div className="grid gap-3 p-3 lg:grid-cols-2">
            <AdminPanel icon="image" title="Logo & imagery">
              <div className="space-y-2.5">
                <Field label="Application logo">
                  <TextInput
                    value={branding.logoText}
                    onChange={(event) => setBranding({ ...branding, logoText: event.target.value })}
                  />
                </Field>
                <Field label="Favicon">
                  <TextInput
                    value={branding.favicon}
                    onChange={(event) => setBranding({ ...branding, favicon: event.target.value })}
                  />
                </Field>
                <Field label="Login page logo">
                  <TextInput
                    value={branding.loginLogo}
                    onChange={(event) =>
                      setBranding({ ...branding, loginLogo: event.target.value })
                    }
                  />
                </Field>
                <Field label="Login background">
                  <Select
                    value={branding.loginBackground}
                    onChange={(value) => setBranding({ ...branding, loginBackground: value })}
                    options={["aurora-dark", "grid-light", "plain"].map((item) => ({
                      value: item,
                      label: item,
                    }))}
                    ariaLabel="Login background"
                  />
                </Field>
              </div>
            </AdminPanel>

            <AdminPanel icon="sparkles" title="Colour & theme">
              <div className="space-y-2.5">
                <div className="grid gap-2.5 sm:grid-cols-3">
                  {[
                    ["primary", "Brand primary"],
                    ["secondary", "Brand secondary"],
                    ["accent", "Accent"],
                  ].map(([key, label]) => (
                    <Field key={key} label={label}>
                      <div className="flex items-center gap-1.5">
                        <span
                          className="h-7 w-7 shrink-0 rounded-md border border-line"
                          style={{ backgroundColor: branding[key as "primary"] }}
                        />
                        <TextInput
                          value={branding[key as "primary"]}
                          onChange={(event) =>
                            setBranding({ ...branding, [key]: event.target.value })
                          }
                          className="font-mono text-[10.5px]"
                        />
                      </div>
                    </Field>
                  ))}
                </div>
                <Field label="Default theme">
                  <Select
                    value={branding.defaultTheme}
                    onChange={(value) =>
                      setBranding({
                        ...branding,
                        defaultTheme: value as BrandingSettings["defaultTheme"],
                      })
                    }
                    options={[
                      { value: "dark", label: "Dark (Control Room)" },
                      { value: "light", label: "Light (Blueprint)" },
                      { value: "system", label: "System" },
                    ]}
                    ariaLabel="Default theme"
                  />
                </Field>
                <Field label="Typography">
                  <Select
                    value={branding.typography}
                    onChange={(value) => setBranding({ ...branding, typography: value })}
                    options={["Inter", "Geist", "IBM Plex Sans"].map((item) => ({
                      value: item,
                      label: item,
                    }))}
                    ariaLabel="Typography"
                  />
                </Field>
                <Field label="Sidebar style">
                  <Select
                    value={branding.sidebarStyle}
                    onChange={(value) =>
                      setBranding({
                        ...branding,
                        sidebarStyle: value as BrandingSettings["sidebarStyle"],
                      })
                    }
                    options={[
                      { value: "expanded", label: "Expanded" },
                      { value: "compact", label: "Compact" },
                    ]}
                    ariaLabel="Sidebar style"
                  />
                </Field>
                <Field label="Footer text">
                  <TextInput
                    value={branding.footerText}
                    onChange={(event) => setBranding({ ...branding, footerText: event.target.value })}
                  />
                </Field>
                <Field label="Copyright">
                  <TextInput
                    value={branding.copyright}
                    onChange={(event) => setBranding({ ...branding, copyright: event.target.value })}
                  />
                </Field>
              </div>
            </AdminPanel>

            <AdminPanel icon="eye" title="Preview" className="lg:col-span-2">
              <div
                className="flex items-center justify-between gap-3 rounded-lg border border-line p-3"
                style={{ backgroundColor: "var(--nf-elevated)" }}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className="flex h-8 w-8 items-center justify-center rounded-[9px] border text-[13px] font-bold text-white"
                    style={{ backgroundColor: branding.primary, borderColor: branding.secondary }}
                  >
                    {branding.logoText.slice(0, 1)}
                  </span>
                  <div>
                    <p className="text-[12px] font-semibold text-ink">{general.appName}</p>
                    <p className="text-[9.5px] text-subtle">{general.appDescription}</p>
                  </div>
                </div>
                <div className="flex gap-1">
                  {[branding.primary, branding.secondary, branding.accent].map((colour) => (
                    <span
                      key={colour}
                      className="h-5 w-5 rounded border border-line"
                      style={{ backgroundColor: colour }}
                    />
                  ))}
                </div>
              </div>
              <p className="mt-2 text-[9.5px] text-subtle">
                Branding values are stored centrally. Applying them to the live shell requires the
                backend to serve the configuration at boot; the preview above reflects the saved
                colours only.
              </p>
            </AdminPanel>
          </div>
        ) : null}

        {tab === "navigation" ? (
          <div className="p-3">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <p className="text-[10.5px] text-subtle">
                Order, visibility and availability of registered application routes.
              </p>
              <Badge tone="brand">Registered routes only</Badge>
            </div>
            <div className="divide-y divide-line rounded-lg border border-line">
              {[...config.modules]
                .sort((a, b) => a.order - b.order)
                .map((module) => (
                  <div
                    key={module.id}
                    className="flex flex-wrap items-center gap-x-2 gap-y-1 px-2.5 py-2"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-line bg-elevated text-subtle">
                      <Icon name={module.icon} className="h-3 w-3" />
                    </span>
                    <span className="min-w-[110px] flex-1">
                      <span className="block truncate text-[10.5px] font-medium text-ink">
                        {module.label}
                      </span>
                      <span className="block truncate font-mono text-[8.5px] text-subtle">
                        {module.route}
                      </span>
                    </span>

                    <span className="hidden shrink-0 items-center gap-1 sm:flex">
                      <button
                        type="button"
                        onClick={() => moveModule(module, -1)}
                        aria-label={`Move ${module.label} up`}
                        className="flex h-5 w-5 items-center justify-center rounded text-subtle hover:bg-elevated hover:text-ink"
                      >
                        <Icon name="chevron-down" className="h-3 w-3 rotate-180" />
                      </button>
                      <span className="w-4 text-center font-mono text-[9px] text-subtle tnum">
                        {module.order}
                      </span>
                      <button
                        type="button"
                        onClick={() => moveModule(module, 1)}
                        aria-label={`Move ${module.label} down`}
                        className="flex h-5 w-5 items-center justify-center rounded text-subtle hover:bg-elevated hover:text-ink"
                      >
                        <Icon name="chevron-down" className="h-3 w-3" />
                      </button>
                    </span>

                    <span className="flex shrink-0 items-center gap-1">
                      <span className="text-[8.5px] uppercase tracking-wide text-subtle">
                        Visible
                      </span>
                      <Toggle
                        compact
                        checked={module.enabled}
                        onChange={(checked) =>
                          update(
                            "modules",
                            (rows) =>
                              rows.map((row) =>
                                row.id === module.id ? { ...row, enabled: checked } : row,
                              ),
                            {
                              action: checked ? "Module enabled" : "Module disabled",
                              resourceType: "Module",
                              resourceId: module.name,
                              origin: "Admin · Navigation",
                            },
                          )
                        }
                        label={`${module.enabled ? "Hide" : "Show"} ${module.label} in navigation`}
                      />
                    </span>

                    <span className="flex shrink-0 items-center gap-1">
                      <span className="text-[8.5px] uppercase tracking-wide text-subtle">
                        Maint.
                      </span>
                      <Toggle
                        compact
                        checked={module.maintenance}
                        onChange={(checked) =>
                          update(
                            "modules",
                            (rows) =>
                              rows.map((row) =>
                                row.id === module.id ? { ...row, maintenance: checked } : row,
                              ),
                            {
                              action: "Module maintenance flag changed",
                              resourceType: "Module",
                              resourceId: module.name,
                              origin: "Admin · Navigation",
                            },
                          )
                        }
                        label={`Maintenance mode for ${module.label}`}
                      />
                    </span>

                    <span className="hidden shrink-0 font-mono text-[8.5px] text-subtle xl:block">
                      {module.featureFlag}
                    </span>
                  </div>
                ))}
            </div>
            <p className="mt-2 text-[9.5px] text-subtle">
              Disabled modules are hidden from navigation and blocked by the route guard. Routes
              are chosen from the registry — arbitrary URLs cannot be added.
            </p>
          </div>
        ) : null}

        {tab === "sdlc" ? (
          <div className="p-3">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <p className="text-[10.5px] text-subtle">
                {config.sdlcStages.length} stages · ordered pipeline with dependencies
              </p>
              <Button
                size="sm"
                onClick={() =>
                  setStageDrawer({
                    ...config.sdlcStages[0],
                    id: `stg-${Date.now()}`,
                    name: "",
                    identifier: "",
                    order: config.sdlcStages.length + 1,
                    protected: false,
                    enabled: false,
                  })
                }
              >
                <Icon name="plus" className="h-3.5 w-3.5" />
                Add stage
              </Button>
            </div>

            <ol className="space-y-1.5">
              {[...config.sdlcStages]
                .sort((a, b) => a.order - b.order)
                .map((stage, index) => (
                  <li
                    key={stage.id}
                    className="flex flex-wrap items-center gap-x-2.5 gap-y-1 rounded-lg border border-line bg-elevated/20 px-2.5 py-2"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-line bg-surface font-mono text-[9px] text-muted tnum">
                      {index + 1}
                    </span>
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-brand/20 bg-brand-soft text-brand">
                      <Icon name={stage.icon} className="h-3 w-3" />
                    </span>
                    <span className="min-w-[130px] flex-1">
                      <span className="flex items-center gap-1">
                        <span className="truncate text-[10.5px] font-medium text-ink">
                          {stage.name}
                        </span>
                        {stage.protected ? (
                          <Icon name="lock" className="h-2.5 w-2.5 shrink-0 text-warn" />
                        ) : null}
                      </span>
                      <span className="block truncate font-mono text-[8.5px] text-subtle">
                        {stage.identifier}
                      </span>
                    </span>
                    <span className="hidden shrink-0 text-[9px] text-subtle md:block">
                      {config.agents.find((agent) => agent.id === stage.supervisorAgentId)?.name ??
                        "No supervisor"}
                    </span>
                    {stage.approvalGate ? (
                      <Badge tone="brand" className="shrink-0 px-1.5 py-[1px] text-[8.5px]">
                        {stage.approvalGate}
                      </Badge>
                    ) : null}
                    {stage.mandatory ? (
                      <Badge tone="warn" className="shrink-0 px-1.5 py-[1px] text-[8.5px]">
                        Mandatory
                      </Badge>
                    ) : null}
                    <StatusPill status={stage.enabled ? "active" : "disabled"} />
                    <button
                      type="button"
                      onClick={() => setStageDrawer({ ...stage })}
                      className="shrink-0 text-[9.5px] font-medium text-brand hover:text-brand-strong"
                    >
                      Configure
                    </button>
                  </li>
                ))}
            </ol>

            <div className="mt-2">
              <ProtectedNote>
                Security Validation and Production Deployment are protected stages. They cannot be
                removed or made optional.
              </ProtectedNote>
            </div>
          </div>
        ) : null}

        {tab === "ai" ? (
          <div className="grid gap-3 p-3 lg:grid-cols-2">
            <AdminPanel icon="sparkles" title="Default models">
              <div className="grid gap-2.5 sm:grid-cols-2">
                {[
                  ["providerId", "Default AI provider", config.providers.map((p) => ({ value: p.id, label: p.name }))],
                  ["reasoningModelId", "Reasoning model", config.models.filter((m) => m.category === "reasoning").map((m) => ({ value: m.id, label: m.name }))],
                  ["codingModelId", "Coding model", config.models.filter((m) => m.category === "coding" || m.category === "reasoning").map((m) => ({ value: m.id, label: m.name }))],
                  ["lightweightModelId", "Lightweight model", config.models.filter((m) => m.category === "lightweight").map((m) => ({ value: m.id, label: m.name }))],
                  ["embeddingModelId", "Embedding model", config.models.filter((m) => m.category === "embedding").map((m) => ({ value: m.id, label: m.name }))],
                  ["fallbackProviderId", "Fallback provider", config.providers.map((p) => ({ value: p.id, label: p.name }))],
                ].map(([key, label, options]) => (
                  <Field key={String(key)} label={String(label)}>
                    <Select
                      value={String(ai[key as keyof AiDefaults])}
                      onChange={(value) => setAi({ ...ai, [key as string]: value })}
                      options={options as { value: string; label: string }[]}
                      ariaLabel={String(label)}
                    />
                  </Field>
                ))}
              </div>
            </AdminPanel>

            <AdminPanel icon="gauge" title="Execution limits">
              <div className="grid gap-2.5 sm:grid-cols-2">
                {[
                  ["maxConcurrentProjects", "Max concurrent projects"],
                  ["maxConcurrentAgents", "Max concurrent agents"],
                  ["maxRetries", "Max retry count"],
                  ["executionTimeoutMinutes", "Execution timeout (min)"],
                  ["tokenLimit", "Default token limit"],
                  ["projectBudgetUsd", "Default project budget (USD)"],
                  ["agentBudgetUsd", "Default agent budget (USD)"],
                ].map(([key, label]) => (
                  <Field key={key} label={label}>
                    <TextInput
                      type="number"
                      value={String(ai[key as keyof AiDefaults])}
                      onChange={(event) =>
                        setAi({ ...ai, [key]: Number(event.target.value) || 0 })
                      }
                    />
                  </Field>
                ))}
                <Field label="Failure strategy">
                  <TextInput
                    value={ai.failureStrategy}
                    onChange={(event) => setAi({ ...ai, failureStrategy: event.target.value })}
                  />
                </Field>
              </div>
            </AdminPanel>
          </div>
        ) : null}

        {tab === "notifications" ? (
          <div className="grid gap-3 p-3 lg:grid-cols-2">
            <AdminPanel icon="mail" title="Channels" subtitle="Transport configuration">
              <div className="grid gap-2.5 sm:grid-cols-2">
                <Field label="SMTP host">
                  <TextInput
                    value={config.notificationInfra.smtpHost}
                    onChange={(event) =>
                      update(
                        "notificationInfra",
                        (current) => ({ ...current, smtpHost: event.target.value }),
                        {
                          action: "SMTP host updated",
                          resourceType: "NotificationInfra",
                          resourceId: "smtp",
                          origin: "Admin · Notifications",
                        },
                      )
                    }
                  />
                </Field>
                <Field label="SMTP port">
                  <TextInput
                    type="number"
                    value={String(config.notificationInfra.smtpPort)}
                    onChange={(event) =>
                      update(
                        "notificationInfra",
                        (current) => ({
                          ...current,
                          smtpPort: Number(event.target.value) || 0,
                        }),
                        {
                          action: "SMTP port updated",
                          resourceType: "NotificationInfra",
                          resourceId: "smtp",
                          origin: "Admin · Notifications",
                        },
                      )
                    }
                  />
                </Field>
                <Field label="Slack workspace" className="sm:col-span-2">
                  <TextInput
                    value={config.notificationInfra.slackWorkspace}
                    onChange={(event) =>
                      update(
                        "notificationInfra",
                        (current) => ({ ...current, slackWorkspace: event.target.value }),
                        {
                          action: "Slack workspace updated",
                          resourceType: "NotificationInfra",
                          resourceId: "slack",
                          origin: "Admin · Notifications",
                        },
                      )
                    }
                  />
                </Field>
                <Field label="Teams tenant" className="sm:col-span-2">
                  <TextInput
                    value={config.notificationInfra.teamsTenant}
                    onChange={(event) =>
                      update(
                        "notificationInfra",
                        (current) => ({ ...current, teamsTenant: event.target.value }),
                        {
                          action: "Teams tenant updated",
                          resourceType: "NotificationInfra",
                          resourceId: "teams",
                          origin: "Admin · Notifications",
                        },
                      )
                    }
                  />
                </Field>
                <Field label="Webhook endpoint" className="sm:col-span-2">
                  <TextInput
                    value={config.notificationInfra.webhookEndpoint}
                    onChange={(event) =>
                      update(
                        "notificationInfra",
                        (current) => ({ ...current, webhookEndpoint: event.target.value }),
                        {
                          action: "Webhook endpoint updated",
                          resourceType: "NotificationInfra",
                          resourceId: "webhook",
                          origin: "Admin · Notifications",
                        },
                      )
                    }
                  />
                </Field>
              </div>
            </AdminPanel>

            <AdminPanel
              icon="bell"
              title="Notification events"
              subtitle="Who is notified, where and when"
            >
              <ul className="divide-y divide-line rounded-lg border border-line">
                {config.notifications.map((rule) => (
                  <li key={rule.id} className="flex items-center gap-2 px-2.5 py-1.5">
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[10.5px] font-medium text-ink">
                        {rule.event}
                      </span>
                      <span className="block truncate text-[8.5px] text-subtle">
                        {rule.channels.join(" · ")} → {rule.recipientRoles.length} roles
                        {rule.recipientGroups.length ? ` · ${rule.recipientGroups.length} groups` : ""}
                      </span>
                    </span>
                    <select
                      value={rule.frequency}
                      onChange={(event) => {
                        const next = event.target.value as NotificationRule["frequency"];
                        update(
                          "notifications",
                          (rows) =>
                            rows.map((row) =>
                              row.id === rule.id ? { ...row, frequency: next } : row,
                            ),
                          {
                            action: "Notification frequency updated",
                            resourceType: "Notification",
                            resourceId: rule.event,
                            origin: "Admin · Notifications",
                            updated: next,
                          },
                        );
                      }}
                      aria-label={`${rule.event} frequency`}
                      className="h-6 shrink-0 rounded border border-line bg-elevated/60 px-1 text-[9px] text-muted outline-none focus:border-brand/60"
                    >
                      <option value="immediate">Immediate</option>
                      <option value="digest">Digest</option>
                      <option value="daily">Daily</option>
                    </select>
                    <Toggle
                      compact
                      checked={rule.enabled}
                      onChange={(checked) =>
                        update(
                          "notifications",
                          (rows) =>
                            rows.map((row) =>
                              row.id === rule.id ? { ...row, enabled: checked } : row,
                            ),
                          {
                            action: checked
                              ? "Notification enabled"
                              : "Notification disabled",
                            resourceType: "Notification",
                            resourceId: rule.event,
                            origin: "Admin · Notifications",
                          },
                        )
                      }
                      label={`${rule.enabled ? "Disable" : "Enable"} ${rule.event}`}
                    />
                  </li>
                ))}
              </ul>
            </AdminPanel>
          </div>
        ) : null}

        {tab === "billing" ? (
          <div className="grid gap-3 p-3 lg:grid-cols-2">
            <AdminPanel icon="circle-dollar" title="Budgets" subtitle="Currency: USD">
              <div className="grid gap-2.5 sm:grid-cols-2">
                {[
                  ["orgMonthlyBudgetUsd", "Organisation monthly budget"],
                  ["projectBudgetUsd", "Default project budget"],
                  ["agentBudgetUsd", "Default agent budget"],
                  ["modelBudgetUsd", "Model usage budget"],
                  ["infraBudgetUsd", "Infrastructure budget"],
                  ["warningThresholdPct", "Warning threshold (%)"],
                  ["hardLimitPct", "Hard limit threshold (%)"],
                ].map(([key, label]) => (
                  <Field key={key} label={label}>
                    <TextInput
                      type="number"
                      value={String(billing[key as keyof BillingSettings])}
                      onChange={(event) =>
                        setBilling({ ...billing, [key]: Number(event.target.value) || 0 })
                      }
                    />
                  </Field>
                ))}
                <Field label="Cost allocation">
                  <Select
                    value={billing.allocationMethod}
                    onChange={(value) =>
                      setBilling({
                        ...billing,
                        allocationMethod: value as BillingSettings["allocationMethod"],
                      })
                    }
                    options={[
                      { value: "usage", label: "By usage" },
                      { value: "equal", label: "Equal split" },
                      { value: "custom", label: "Custom weights" },
                    ]}
                    ariaLabel="Cost allocation"
                  />
                </Field>
                <Field label="Budget exceeded action" className="sm:col-span-2">
                  <TextInput
                    value={billing.exceededAction}
                    onChange={(event) =>
                      setBilling({ ...billing, exceededAction: event.target.value })
                    }
                  />
                </Field>
              </div>
            </AdminPanel>

            <AdminPanel icon="bar-chart" title="Utilisation" subtitle="Current period">
              <div className="space-y-2.5">
                {[
                  ["Organisation budget", 72, `$${Math.round(billing.orgMonthlyBudgetUsd * 0.72).toLocaleString()} of $${billing.orgMonthlyBudgetUsd.toLocaleString()}`],
                  ["Model usage", 81, `$${Math.round(billing.modelBudgetUsd * 0.81).toLocaleString()} of $${billing.modelBudgetUsd.toLocaleString()}`],
                  ["Infrastructure", 64, `$${Math.round(billing.infraBudgetUsd * 0.64).toLocaleString()} of $${billing.infraBudgetUsd.toLocaleString()}`],
                ].map(([label, pct, detail]) => (
                  <div key={String(label)}>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10.5px] text-muted">{label}</span>
                      <span className="font-mono text-[9.5px] text-subtle tnum">{detail}</span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-elevated">
                      <div
                        className={cn(
                          "h-full rounded-full",
                          Number(pct) >= 100
                            ? "bg-danger"
                            : Number(pct) >= Number(billing.warningThresholdPct)
                              ? "bg-warn"
                              : "bg-success",
                        )}
                        style={{ width: `${Math.min(100, Number(pct))}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-2 text-[9px] text-subtle">
                Budgets are advisory ceilings until enforced by the execution policy engine.
              </p>
            </AdminPanel>
          </div>
        ) : null}

        {tab === "storage" ? (
          <div className="grid gap-3 p-3 lg:grid-cols-2">
            <AdminPanel icon="database" title="Storage">
              <div className="grid gap-2.5 sm:grid-cols-2">
                <Field label="Storage provider">
                  <TextInput
                    value={storage.provider}
                    onChange={(event) => setStorage({ ...storage, provider: event.target.value })}
                  />
                </Field>
                <Field label="Bucket">
                  <TextInput
                    value={storage.bucket}
                    onChange={(event) => setStorage({ ...storage, bucket: event.target.value })}
                  />
                </Field>
                <Field label="Region">
                  <TextInput
                    value={storage.region}
                    onChange={(event) => setStorage({ ...storage, region: event.target.value })}
                  />
                </Field>
                <Field label="Max upload (MB)">
                  <TextInput
                    type="number"
                    value={String(storage.maxUploadMb)}
                    onChange={(event) =>
                      setStorage({ ...storage, maxUploadMb: Number(event.target.value) || 0 })
                    }
                  />
                </Field>
                <Field label="Encryption" className="sm:col-span-2">
                  <TextInput
                    value={storage.encryption}
                    onChange={(event) => setStorage({ ...storage, encryption: event.target.value })}
                  />
                </Field>
              </div>
            </AdminPanel>

            <AdminPanel icon="clock" title="Retention & backup">
              <div className="grid gap-2.5 sm:grid-cols-2">
                <Field label="Document retention (days)">
                  <TextInput
                    type="number"
                    value={String(storage.documentRetentionDays)}
                    onChange={(event) =>
                      setStorage({
                        ...storage,
                        documentRetentionDays: Number(event.target.value) || 0,
                      })
                    }
                  />
                </Field>
                <Field label="Artifact retention (days)">
                  <TextInput
                    type="number"
                    value={String(storage.artifactRetentionDays)}
                    onChange={(event) =>
                      setStorage({
                        ...storage,
                        artifactRetentionDays: Number(event.target.value) || 0,
                      })
                    }
                  />
                </Field>
                <Field label="Log retention (days)">
                  <TextInput
                    type="number"
                    value={String(storage.logRetentionDays)}
                    onChange={(event) =>
                      setStorage({ ...storage, logRetentionDays: Number(event.target.value) || 0 })
                    }
                  />
                </Field>
                <Field label="Backup frequency">
                  <TextInput
                    value={storage.backupFrequency}
                    onChange={(event) =>
                      setStorage({ ...storage, backupFrequency: event.target.value })
                    }
                  />
                </Field>
                <Field label="Backup location" className="sm:col-span-2">
                  <TextInput
                    value={storage.backupLocation}
                    onChange={(event) =>
                      setStorage({ ...storage, backupLocation: event.target.value })
                    }
                  />
                </Field>
              </div>
            </AdminPanel>
          </div>
        ) : null}

        {tab === "maintenance" ? (
          <div className="grid gap-3 p-3 lg:grid-cols-2">
            <AdminPanel icon="settings" title="Maintenance">
              <div className="space-y-2.5">
                <div className="rounded-lg border border-warn/25 bg-warn-soft p-2.5">
                  <Toggle
                    compact={false}
                    checked={maintenance.maintenanceMode}
                    onChange={(checked) =>
                      setMaintenance({ ...maintenance, maintenanceMode: checked })
                    }
                    label="Maintenance mode"
                    hint="Blocks writes for non-administrators. Read-only surfaces stay available."
                  />
                </div>
                <Field label="Maintenance message">
                  <TextArea
                    rows={2}
                    value={maintenance.message}
                    onChange={(event) =>
                      setMaintenance({ ...maintenance, message: event.target.value })
                    }
                  />
                </Field>
                <Field label="Scheduled window">
                  <TextInput
                    value={maintenance.window}
                    onChange={(event) =>
                      setMaintenance({ ...maintenance, window: event.target.value })
                    }
                  />
                </Field>
                <div className="grid gap-2.5 sm:grid-cols-3">
                  <Field label="App version">
                    <TextInput
                      value={maintenance.appVersion}
                      onChange={(event) =>
                        setMaintenance({ ...maintenance, appVersion: event.target.value })
                      }
                    />
                  </Field>
                  <Field label="API version">
                    <TextInput
                      value={maintenance.apiVersion}
                      onChange={(event) =>
                        setMaintenance({ ...maintenance, apiVersion: event.target.value })
                      }
                    />
                  </Field>
                  <Field label="Database">
                    <TextInput
                      value={maintenance.databaseVersion}
                      onChange={(event) =>
                        setMaintenance({ ...maintenance, databaseVersion: event.target.value })
                      }
                    />
                  </Field>
                </div>
              </div>
            </AdminPanel>

            <AdminPanel icon="zap" title="Feature flags" subtitle="Runtime toggles">
              <ul className="divide-y divide-line rounded-lg border border-line">
                {maintenance.featureFlags.map((flag) => (
                  <li key={flag.key} className="flex items-center gap-2 px-2.5 py-1.5">
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[10.5px] text-ink">{flag.label}</span>
                      <span className="block truncate font-mono text-[8.5px] text-subtle">
                        {flag.key}
                      </span>
                    </span>
                    <Toggle
                      compact
                      checked={flag.enabled}
                      onChange={(checked) =>
                        setMaintenance({
                          ...maintenance,
                          featureFlags: maintenance.featureFlags.map((row) =>
                            row.key === flag.key ? { ...row, enabled: checked } : row,
                          ),
                        })
                      }
                      label={`Toggle ${flag.label}`}
                    />
                  </li>
                ))}
              </ul>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                <Field label="Health check interval (s)">
                  <TextInput
                    type="number"
                    value={String(maintenance.healthCheckIntervalSec)}
                    onChange={(event) =>
                      setMaintenance({
                        ...maintenance,
                        healthCheckIntervalSec: Number(event.target.value) || 0,
                      })
                    }
                  />
                </Field>
                <Field label="Cache TTL (min)">
                  <TextInput
                    type="number"
                    value={String(maintenance.cacheTtlMinutes)}
                    onChange={(event) =>
                      setMaintenance({
                        ...maintenance,
                        cacheTtlMinutes: Number(event.target.value) || 0,
                      })
                    }
                  />
                </Field>
              </div>
              <div className="mt-2 space-y-1">
                <p className="text-[9.5px] text-subtle">{maintenance.backupStatus}</p>
                <p className="text-[9.5px] text-subtle">{maintenance.disasterRecovery}</p>
              </div>
            </AdminPanel>
          </div>
        ) : null}

        {tab === "security" ? (
          <div className="grid gap-3 p-3 lg:grid-cols-2">
            <AdminPanel icon="shield-check" title="Authentication" subtitle="How users prove who they are">
              <div className="space-y-2.5">
                <Field label="Authentication method">
                  <Select
                    value={security.authenticationMethod}
                    onChange={(value) =>
                      setSecurity({
                        ...security,
                        authenticationMethod: value as SecuritySettings["authenticationMethod"],
                      })
                    }
                    options={[
                      { value: "password", label: "Password" },
                      { value: "sso", label: "Enterprise SSO (SAML)" },
                      { value: "saml", label: "SAML 2.0" },
                      { value: "oidc", label: "OpenID Connect" },
                    ]}
                    ariaLabel="Authentication method"
                  />
                </Field>

                <div className="rounded-lg border border-line bg-elevated/30 p-2.5">
                  <Toggle
                    compact={false}
                    checked={security.demoLoginEnabled}
                    onChange={(checked) =>
                      setSecurity({ ...security, demoLoginEnabled: checked })
                    }
                    label="Demo login enabled"
                    hint="Allows the admin@admin.com demo account. Disable before any production use."
                  />
                </div>

                <div className="rounded-lg border border-line bg-elevated/30 p-2.5">
                  <Toggle
                    compact={false}
                    checked={security.ssoEnabled}
                    onChange={(checked) => setSecurity({ ...security, ssoEnabled: checked })}
                    label="SSO enabled"
                    hint="Shows the SSO entry point on the sign-in screen."
                  />
                </div>

                <div className="rounded-lg border border-line bg-elevated/30 p-2.5">
                  <Toggle
                    compact={false}
                    checked={security.mfaRequired}
                    onChange={(checked) => setSecurity({ ...security, mfaRequired: checked })}
                    label="MFA required"
                    hint="Enforced by the identity provider; the demo adapter cannot enforce it."
                  />
                </div>

                <div className="rounded-lg border border-line bg-elevated/30 p-2.5">
                  <Toggle
                    compact={false}
                    checked={security.rememberMeEnabled}
                    onChange={(checked) =>
                      setSecurity({ ...security, rememberMeEnabled: checked })
                    }
                    label="Remember me enabled"
                    hint="Extends the session to the maximum session duration."
                  />
                </div>
              </div>
            </AdminPanel>

            <AdminPanel icon="clock" title="Session lifecycle" subtitle="Timeouts and concurrency">
              <div className="grid gap-2.5 sm:grid-cols-2">
                <Field label="Session inactivity timeout (min)">
                  <TextInput
                    type="number"
                    min={5}
                    value={String(security.sessionTimeoutMinutes)}
                    onChange={(event) =>
                      setSecurity({
                        ...security,
                        sessionTimeoutMinutes: Math.max(1, Number(event.target.value) || 0),
                      })
                    }
                  />
                </Field>
                <Field label="Maximum session duration (hours)">
                  <TextInput
                    type="number"
                    min={1}
                    value={String(security.maxSessionDurationHours)}
                    onChange={(event) =>
                      setSecurity({
                        ...security,
                        maxSessionDurationHours: Math.max(1, Number(event.target.value) || 0),
                      })
                    }
                  />
                </Field>
                <Field label="Expiry warning duration (min)">
                  <TextInput
                    type="number"
                    min={1}
                    value={String(security.expiryWarningMinutes)}
                    onChange={(event) =>
                      setSecurity({
                        ...security,
                        expiryWarningMinutes: Math.max(1, Number(event.target.value) || 0),
                      })
                    }
                  />
                </Field>
                <Field label="Maximum concurrent sessions">
                  <TextInput
                    type="number"
                    min={1}
                    value={String(security.maxConcurrentSessions)}
                    onChange={(event) =>
                      setSecurity({
                        ...security,
                        maxConcurrentSessions: Math.max(1, Number(event.target.value) || 0),
                      })
                    }
                  />
                </Field>
              </div>

              <div className="mt-2.5 rounded-lg border border-line bg-elevated/30 p-2.5">
                <Toggle
                  compact={false}
                  checked={security.automaticLogout}
                  onChange={(checked) =>
                    setSecurity({ ...security, automaticLogout: checked })
                  }
                  label="Automatic logout"
                  hint="Sign the user out and clear state when the session expires."
                />
              </div>

              <p className="mt-2 flex items-start gap-1.5 rounded-lg border border-info/25 bg-info-soft px-2.5 py-2 text-[9.5px] leading-relaxed text-muted">
                <Icon name="info" className="mt-0.5 h-3 w-3 shrink-0 text-info" />
                Timeouts are applied by the session service. A production deployment must also
                enforce them server-side, including idle expiry and absolute session length.
              </p>
            </AdminPanel>

            <AdminPanel icon="lock" title="Lockout & password policy" className="lg:col-span-2">
              <div className="grid gap-2.5 sm:grid-cols-4">
                <Field label="Failed login attempt limit">
                  <TextInput
                    type="number"
                    min={1}
                    value={String(security.failedLoginLimit)}
                    onChange={(event) =>
                      setSecurity({
                        ...security,
                        failedLoginLimit: Math.max(1, Number(event.target.value) || 0),
                      })
                    }
                  />
                </Field>
                <Field label="Account lockout (min)">
                  <TextInput
                    type="number"
                    min={1}
                    value={String(security.lockoutMinutes)}
                    onChange={(event) =>
                      setSecurity({
                        ...security,
                        lockoutMinutes: Math.max(1, Number(event.target.value) || 0),
                      })
                    }
                  />
                </Field>
                <Field label="Password minimum length">
                  <TextInput
                    type="number"
                    min={8}
                    value={String(security.passwordMinLength)}
                    onChange={(event) =>
                      setSecurity({
                        ...security,
                        passwordMinLength: Math.max(8, Number(event.target.value) || 8),
                      })
                    }
                  />
                </Field>
                <div className="rounded-lg border border-line bg-elevated/30 px-2.5 py-2">
                  <Toggle
                    compact={false}
                    checked={security.passwordRequireSymbol}
                    onChange={(checked) =>
                      setSecurity({ ...security, passwordRequireSymbol: checked })
                    }
                    label="Require symbol"
                  />
                </div>
              </div>

              <div className="mt-2.5 flex flex-wrap items-center gap-2 rounded-lg border border-warn/25 bg-warn-soft px-2.5 py-2">
                <Icon name="alert-triangle" className="h-3.5 w-3.5 shrink-0 text-warn" />
                <p className="min-w-0 flex-1 text-[9.5px] leading-relaxed text-muted">
                  These controls govern the demo adapter only. Real enforcement requires the
                  identity provider and server-side session store.
                </p>
                <Button
                  size="sm"
                  onClick={() => setSecurity({ ...defaultSecuritySettings })}
                >
                  <Icon name="refresh" className="h-3.5 w-3.5" />
                  Reset defaults
                </Button>
              </div>
            </AdminPanel>
          </div>
        ) : null}

        {tab === "versions" ? (
          <div className="space-y-2 p-3">
            {config.versions.map((version) => {
              const isCurrent = version.id === config.currentVersionId;
              return (
                <div
                  key={version.id}
                  className={cn(
                    "rounded-xl border p-2.5",
                    isCurrent ? "border-brand/40 bg-brand-soft" : "border-line bg-elevated/20",
                  )}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[10px] font-medium text-ink">
                      {version.id}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-[10.5px] text-muted">
                      {version.label}
                    </span>
                    {isCurrent ? <Badge tone="brand">Current</Badge> : null}
                    <span className="text-[9px] text-subtle">
                      {version.author} · {version.createdAt}
                    </span>
                    {!isCurrent && version.snapshot ? (
                      <button
                        type="button"
                        onClick={() => restore(version.id)}
                        className="text-[9.5px] font-medium text-brand hover:text-brand-strong"
                      >
                        Restore
                      </button>
                    ) : null}
                  </div>
                  <ul className="mt-1.5 flex flex-wrap gap-1">
                    {version.changes.map((change) => (
                      <li
                        key={change}
                        className="rounded border border-line bg-surface px-1.5 py-0.5 text-[9px] text-subtle"
                      >
                        {change}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        ) : null}
      </div>

      <Dialog
        open={Boolean(stageDrawer)}
        onClose={() => setStageDrawer(null)}
        title={stageDrawer?.name || "SDLC stage"}
        subtitle={stageDrawer?.identifier}
        width={640}
        footer={
          <>
            <Button size="md" onClick={() => setStageDrawer(null)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="md"
              disabled={!stageDrawer?.name.trim()}
              onClick={() => {
                if (!stageDrawer) return;
                const exists = config.sdlcStages.some((row) => row.id === stageDrawer.id);
                update(
                  "sdlcStages",
                  (rows) =>
                    exists
                      ? rows.map((row) => (row.id === stageDrawer.id ? stageDrawer : row))
                      : [...rows, stageDrawer],
                  {
                    action: exists ? "SDLC stage updated" : "SDLC stage created",
                    resourceType: "SdlcStage",
                    resourceId: stageDrawer.name,
                    origin: "Admin · SDLC Configuration",
                  },
                );
                setStageDrawer(null);
              }}
            >
              <Icon name="save" className="h-3.5 w-3.5" />
              Save stage
            </Button>
          </>
        }
      >
        {stageDrawer ? (
          <div className="space-y-3">
            <div className="grid gap-2.5 sm:grid-cols-2">
              <Field label="Stage name" required>
                <TextInput
                  value={stageDrawer.name}
                  onChange={(event) =>
                    setStageDrawer({ ...stageDrawer, name: event.target.value })
                  }
                  disabled={stageDrawer.protected}
                />
              </Field>
              <Field label="Stage identifier">
                <TextInput
                  value={stageDrawer.identifier}
                  onChange={(event) =>
                    setStageDrawer({
                      ...stageDrawer,
                      identifier: event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"),
                    })
                  }
                  disabled={stageDrawer.protected}
                />
              </Field>
              <Field label="Default supervisor">
                <Select
                  value={stageDrawer.supervisorAgentId}
                  onChange={(value) =>
                    setStageDrawer({ ...stageDrawer, supervisorAgentId: value })
                  }
                  options={config.agents.map((agent) => ({ value: agent.id, label: agent.name }))}
                  ariaLabel="Default supervisor"
                />
              </Field>
              <Field label="Approval gate">
                <Select
                  value={stageDrawer.approvalGate}
                  onChange={(value) => setStageDrawer({ ...stageDrawer, approvalGate: value })}
                  options={[
                    { value: "", label: "No gate" },
                    { value: "G1", label: "G1 — Requirements" },
                    { value: "G2", label: "G2 — Architecture" },
                    { value: "G3", label: "G3 — UAT & quality" },
                    { value: "G4", label: "G4 — Production release" },
                  ]}
                  ariaLabel="Approval gate"
                  className={cn(stageDrawer.protected && "pointer-events-none opacity-60")}
                />
              </Field>
              <Field label="Failure behaviour" className="sm:col-span-2">
                <TextInput
                  value={stageDrawer.failureBehaviour}
                  onChange={(event) =>
                    setStageDrawer({ ...stageDrawer, failureBehaviour: event.target.value })
                  }
                />
              </Field>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              <div className="rounded-lg border border-line bg-elevated/30 p-2.5">
                <Toggle
                  compact={false}
                  checked={stageDrawer.mandatory}
                  onChange={(checked) =>
                    setStageDrawer({ ...stageDrawer, mandatory: checked })
                  }
                  label="Mandatory stage"
                  hint="Protected stages stay mandatory."
                />
              </div>
              <div className="rounded-lg border border-line bg-elevated/30 p-2.5">
                <Toggle
                  compact={false}
                  checked={stageDrawer.parallel}
                  onChange={(checked) => setStageDrawer({ ...stageDrawer, parallel: checked })}
                  label="Allow parallel execution"
                />
              </div>
            </div>
            {stageDrawer.protected ? (
              <ProtectedNote>
                This stage is protected: security validation and production approval cannot be
                removed, made optional or reordered below their dependency.
              </ProtectedNote>
            ) : null}
          </div>
        ) : null}
      </Dialog>

      <Dialog
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        title="Export configuration"
        subtitle="Secrets and credentials are excluded from the export."
        width={480}
        footer={
          <>
            <Button size="md" onClick={() => setExportOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="md"
              onClick={() => {
                const safe = {
                  general,
                  branding,
                  modules: config.modules,
                  sdlcStages: config.sdlcStages,
                  aiDefaults: ai,
                  notifications: config.notifications,
                  notificationInfra: config.notificationInfra,
                  billing,
                  storage,
                  maintenance,
                  exportedAt: new Date().toISOString(),
                  note: "Credential references only. No secret values included.",
                };
                const blob = new Blob([JSON.stringify(safe, null, 2)], {
                  type: "application/json",
                });
                const url = URL.createObjectURL(blob);
                const anchor = document.createElement("a");
                anchor.href = url;
                anchor.download = "nexforge-admin-config.json";
                document.body.appendChild(anchor);
                anchor.click();
                anchor.remove();
                URL.revokeObjectURL(url);
                setExportOpen(false);
                audit({
                  action: "Configuration exported",
                  resourceType: "Configuration",
                  resourceId: "organisation",
                  origin: "Admin · Platform Settings",
                });
              }}
            >
              <Icon name="download" className="h-3.5 w-3.5" />
              Download JSON
            </Button>
          </>
        }
      >
        <p className="text-[11.5px] leading-relaxed text-muted">
          Exports core platform configuration only. Users, credentials, audit records and secret
          references are intentionally omitted.
        </p>
      </Dialog>

      <Dialog
        open={importOpen}
        onClose={() => setImportOpen(false)}
        title="Import configuration"
        subtitle="Paste a configuration JSON produced by the export."
        width={560}
        footer={
          <>
            <Button size="md" onClick={() => setImportOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="md"
              onClick={() => {
                try {
                  const parsed = JSON.parse(importText) as Record<string, unknown>;
                  if (parsed.general) setGeneral(parsed.general as GeneralSettings);
                  if (parsed.branding) setBranding(parsed.branding as BrandingSettings);
                  if (parsed.aiDefaults) setAi(parsed.aiDefaults as AiDefaults);
                  if (parsed.billing) setBilling(parsed.billing as BillingSettings);
                  if (parsed.storage) setStorage(parsed.storage as StorageSettings);
                  if (parsed.maintenance) setMaintenance(parsed.maintenance as MaintenanceSettings);
                  setImportOpen(false);
                  setImportText("");
                  setImportError("");
                  audit({
                    action: "Configuration staged from import",
                    resourceType: "Configuration",
                    resourceId: "organisation",
                    origin: "Admin · Platform Settings",
                    updated: "Review and publish to apply",
                  });
                } catch {
                  setImportError("That is not valid JSON.");
                }
              }}
            >
              <Icon name="upload" className="h-3.5 w-3.5" />
              Stage import
            </Button>
          </>
        }
      >
        <textarea
          value={importText}
          onChange={(event) => {
            setImportText(event.target.value);
            setImportError("");
          }}
          rows={8}
          aria-label="Configuration JSON"
          placeholder='{ "general": { ... } }'
          className="w-full resize-none rounded-lg border border-line bg-elevated/60 px-2.5 py-2 font-mono text-[10px] text-ink outline-none focus:border-brand/60"
        />
        {importError ? (
          <p className="mt-1 text-[10px] text-danger">{importError}</p>
        ) : (
          <p className="mt-1 text-[9.5px] text-subtle">
            Imported values are staged locally until you publish, so nothing changes silently.
          </p>
        )}
      </Dialog>

      <ConfirmDialog
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        onConfirm={() => {
          reset();
          setConfirmReset(false);
        }}
        title="Reset configuration?"
        detail="All platform settings, registries and policies return to the seeded defaults. Version history and audit records are retained."
        confirmLabel="Reset to defaults"
        danger
      />
    </div>
  );
}
