"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { Badge } from "@/components/ui/badge";
import { AdminConfigProvider, useAdminConfig } from "./config/store";
import { adminTabs, type AdminTabId } from "./config/types";
import { AdminToaster } from "./admin-toaster";
import { AdminOverview } from "./tabs/overview";
import { UsersAccessTab } from "./tabs/users-access";
import { RegistryTab } from "./tabs/registry";
import { GuardrailsTab } from "./tabs/guardrails";
import { IntegrationsTab } from "./tabs/integrations";
import { EnvironmentsTab } from "./tabs/environments";
import { AuditTab } from "./tabs/audit";
import { SettingsTab } from "./tabs/settings";

function AdminShell() {
  const params = useSearchParams();
  const { config, hydrated } = useAdminConfig();
  const initial = (params.get("tab") as AdminTabId | null) ?? "overview";
  const [tab, setTab] = useState<AdminTabId>(
    adminTabs.some((item) => item.id === initial) ? initial : "overview",
  );

  useEffect(() => {
    const requested = params.get("tab") as AdminTabId | null;
    if (requested && adminTabs.some((item) => item.id === requested)) {
      setTab(requested);
    }
  }, [params]);

  const counts = useMemo<Partial<Record<AdminTabId, number>>>(
    () => ({
      users: config.users.length,
      registry: config.agents.length,
      guardrails: config.guardrails.length,
      integrations: config.integrations.length,
      environments: config.environments.length,
      audit: config.audit.length,
    }),
    [config],
  );

  function navigate(next: AdminTabId) {
    setTab(next);
    document.getElementById("main")?.scrollTo({ top: 0, behavior: "smooth" });
    const url = new URL(window.location.href);
    url.searchParams.set("tab", next);
    window.history.replaceState(null, "", url.toString());
  }

  return (
    <>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-brand/25 bg-brand-soft text-brand">
            <Icon name="settings" className="h-5 w-5" strokeWidth={1.8} />
          </span>
          <div className="min-w-0">
            <h1 className="text-[23px] font-semibold leading-tight tracking-[-0.03em] text-ink">
              Admin
            </h1>
            <p className="mt-1 max-w-[680px] text-[12.5px] leading-relaxed text-muted">
              Manage platform settings, users, access, integrations and governance for NexForge AI.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <Badge tone={hydrated ? "success" : "neutral"} dot>
            {hydrated ? "Central configuration" : "Loading…"}
          </Badge>
          <Badge tone="brand" className="font-mono text-[9.5px]">
            {config.currentVersionId}
          </Badge>
        </div>
      </div>

      <div
        role="tablist"
        aria-label="Admin sections"
        className="no-scrollbar -mx-1 flex items-center gap-0.5 overflow-x-auto border-b border-line px-1"
      >
        {adminTabs.map((item) => {
          const active = tab === item.id;
          const count = counts[item.id];
          return (
            <button
              key={item.id}
              role="tab"
              aria-selected={active}
              onClick={() => navigate(item.id)}
              className={cn(
                "-mb-px flex shrink-0 items-center gap-1.5 rounded-t-lg border-b-2 px-2.5 py-2 text-[12px] font-medium transition-colors",
                active
                  ? "border-brand bg-gradient-to-b from-brand/10 to-transparent text-ink"
                  : "border-transparent text-muted hover:bg-elevated/40 hover:text-ink",
              )}
            >
              <Icon
                name={item.icon}
                className={cn("h-[14px] w-[14px]", active ? "text-brand" : "text-subtle")}
                strokeWidth={1.7}
              />
              {item.label}
              {typeof count === "number" ? (
                <span
                  className={cn(
                    "rounded-full px-1.5 text-[9px] leading-[14px] tnum",
                    active ? "bg-brand/15 text-brand" : "bg-elevated text-subtle",
                  )}
                >
                  {count}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      <div className="mt-3" key={tab}>
        {tab === "overview" ? <AdminOverview onNavigate={navigate} /> : null}
        {tab === "users" ? <UsersAccessTab /> : null}
        {tab === "registry" ? <RegistryTab /> : null}
        {tab === "guardrails" ? <GuardrailsTab /> : null}
        {tab === "integrations" ? <IntegrationsTab /> : null}
        {tab === "environments" ? <EnvironmentsTab /> : null}
        {tab === "audit" ? <AuditTab /> : null}
        {tab === "settings" ? <SettingsTab /> : null}
      </div>

      <AdminToaster />
    </>
  );
}

export function AdminView() {
  return (
    <AdminConfigProvider>
      <AdminShell />
    </AdminConfigProvider>
  );
}
