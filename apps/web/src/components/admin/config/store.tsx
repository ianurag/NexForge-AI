"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { seedConfig } from "./seed";
import { permissionActions, type AdminConfig, type AdminTabId, type PermissionAction } from "./types";

const STORAGE_KEY = "nf-admin-config-v1";

/**
 * The demo actor. In a real deployment this is supplied by the identity
 * provider after authentication; RBAC must be re-enforced server-side.
 */
export const currentActor = {
  id: "USR-001",
  name: "A. Rao",
  roleId: "role-super-admin",
};

export type AuditInput = {
  action: string;
  resourceType: string;
  resourceId: string;
  project?: string;
  environment?: string;
  origin: string;
  previous?: string;
  updated?: string;
  result?: "success" | "denied" | "error";
};

type Store = {
  config: AdminConfig;
  hydrated: boolean;
  /** True when the last write was rejected by the service guard. */
  can: (module: string, action: PermissionAction) => boolean;
  update: <K extends keyof AdminConfig>(
    key: K,
    updater: (value: AdminConfig[K]) => AdminConfig[K],
    audit: AuditInput,
  ) => boolean;
  patch: <K extends keyof AdminConfig>(key: K, value: AdminConfig[K], audit: AuditInput) => boolean;
  audit: (entry: AuditInput) => void;
  publish: (label: string, changes: string[]) => void;
  restore: (versionId: string) => void;
  reset: () => void;
};

const StoreContext = createContext<Store | null>(null);

/** Modules the demo actor can administer. */
const actorModules = new Set([
  "Dashboard",
  "Projects",
  "Workflows",
  "Agents",
  "Approvals",
  "Builds",
  "Deployments",
  "Reports",
  "Admin",
  "Settings",
]);

function requestOrigin(tab?: AdminTabId) {
  return tab ? `Admin · ${tab}` : "Admin";
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

/**
 * Bumped whenever the module registry or the persisted shape changes. A stored
 * configuration with an older version is re-based on the current seed so
 * retired modules (for example the old standalone "Settings" entry) cannot
 * linger in a returning browser.
 */
const STORAGE_VERSION = 2;

type Persisted = Partial<AdminConfig> & { __version?: number };

/**
 * Legacy module routes that no longer exist. Stripped on load regardless of
 * version so a stale entry can never reappear in the sidebar or the Navigation
 * settings table.
 */
const RETIRED_MODULE_ROUTES = new Set(["/admin?tab=settings"]);

function migrate(parsed: Persisted): Persisted {
  const modules = Array.isArray(parsed.modules) ? parsed.modules : [];
  return {
    ...parsed,
    modules: modules.filter(
      (module) => !RETIRED_MODULE_ROUTES.has(module.route),
    ),
  };
}

function load(): AdminConfig {
  if (typeof window === "undefined") return clone(seedConfig);
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return clone(seedConfig);
    const parsed = JSON.parse(raw) as Persisted;

    // Unknown or older schema: keep user data, but re-derive the module
    // registry from the seed so navigation always matches the current build.
    if ((parsed.__version ?? 1) < STORAGE_VERSION) {
      const migrated = migrate(parsed);
      return {
        ...clone(seedConfig),
        ...migrated,
        modules: clone(seedConfig.modules),
        __version: STORAGE_VERSION,
      } as AdminConfig;
    }

    // Merge onto the seed so new fixture keys appear after a deploy.
    return { ...clone(seedConfig), ...migrate(parsed) } as AdminConfig;
  } catch {
    return clone(seedConfig);
  }
}

let auditSeq = 9900;

export function AdminConfigProvider({ children }: { children: React.ReactNode }) {
  const [config, setConfig] = useState<AdminConfig>(() => clone(seedConfig));
  const [hydrated, setHydrated] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    setConfig(load());
    setHydrated(true);
  }, []);

  // Debounced, non-sensitive persistence.
  useEffect(() => {
    if (!hydrated || typeof window === "undefined") return;
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      try {
        const { audit, ...persisted } = config;
        window.localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            ...persisted,
            audit: audit.slice(0, 200),
            __version: STORAGE_VERSION,
          }),
        );
        // Let the shell pick up navigation / branding changes immediately.
        window.dispatchEvent(new Event("nf-config-changed"));
      } catch {
        // Storage may be full or unavailable; the session keeps working.
      }
    }, 400);
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, [config, hydrated]);

  const can = useCallback((module: string, action: PermissionAction) => {
    if (!actorModules.has(module)) return false;
    return permissionActions.includes(action);
  }, []);

  const appendAudit = useCallback((input: AuditInput): AdminConfig["audit"][number] => {
    auditSeq += 1;
    return {
      id: `AUD-${auditSeq}`,
      timestamp: "Just now",
      actor: currentActor.name,
      actorType: "User",
      action: input.action,
      resourceType: input.resourceType,
      resourceId: input.resourceId,
      previous: input.previous,
      updated: input.updated,
      project: input.project,
      environment: input.environment,
      origin: input.origin,
      result: input.result ?? "success",
      correlationId: `cor_${Math.random().toString(16).slice(2, 8)}`,
    };
  }, []);

  const audit = useCallback(
    (entry: AuditInput) => {
      setConfig((current) => ({
        ...current,
        audit: [appendAudit(entry), ...current.audit],
      }));
    },
    [appendAudit],
  );

  const update = useCallback<Store["update"]>(
    (key, updater, auditInput) => {
      if (!can("Admin", "configure")) {
        audit({ ...auditInput, result: "denied" });
        return false;
      }
      setConfig((current) => ({
        ...current,
        [key]: updater(current[key]),
        audit: [appendAudit(auditInput), ...current.audit],
      }));
      return true;
    },
    [appendAudit, audit, can],
  );

  const patch = useCallback<Store["patch"]>(
    (key, value, auditInput) => update(key, () => value, auditInput),
    [update],
  );

  const publish = useCallback(
    (label: string, changes: string[]) => {
      const stamp = new Date().toISOString();
      setConfig((current) => {
        const nextNumber = current.versions.length + 10;
        const version = {
          id: `cfg-v${nextNumber}`,
          label: `v${nextNumber} · ${label}`,
          createdAt: "Just now",
          author: currentActor.name,
          changes,
          snapshot: JSON.stringify({ ...current, versions: undefined, audit: undefined }),
        };
        return {
          ...current,
          versions: [version, ...current.versions],
          currentVersionId: version.id,
          audit: [
            appendAudit({
              action: "Configuration published",
              resourceType: "Version",
              resourceId: version.id,
              origin: "Admin · Version history",
              updated: changes.join(" · "),
            }),
            ...current.audit,
          ],
        };
      });
      void stamp;
    },
    [appendAudit],
  );

  const restore = useCallback(
    (versionId: string) => {
      setConfig((current) => {
        const version = current.versions.find((item) => item.id === versionId);
        if (!version || !version.snapshot) return current;
        try {
          const snapshot = JSON.parse(version.snapshot) as Partial<AdminConfig>;
          return {
            ...current,
            ...snapshot,
            versions: current.versions,
            audit: [
              appendAudit({
                action: "Configuration restored",
                resourceType: "Version",
                resourceId: versionId,
                origin: "Admin · Version history",
              }),
              ...current.audit,
            ],
            currentVersionId: versionId,
          };
        } catch {
          return current;
        }
      });
    },
    [appendAudit],
  );

  const reset = useCallback(() => {
    setConfig((current) => ({
      ...clone(seedConfig),
      versions: current.versions,
      currentVersionId: current.currentVersionId,
      audit: [
        appendAudit({
          action: "Configuration reset to defaults",
          resourceType: "Configuration",
          resourceId: "organisation",
          origin: "Admin · Platform Settings",
        }),
        ...current.audit,
      ],
    }));
  }, [appendAudit]);

  const value = useMemo<Store>(
    () => ({ config, hydrated, can, update, patch, audit, publish, restore, reset }),
    [config, hydrated, can, update, patch, audit, publish, restore, reset],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useAdminConfig() {
  const store = useContext(StoreContext);
  if (!store) {
    throw new Error("useAdminConfig must be used inside AdminConfigProvider");
  }
  return store;
}

/** Convenience selector for a single entity collection. */
export function useCollection<K extends keyof AdminConfig>(key: K) {
  const { config, update, patch } = useAdminConfig();
  return { items: config[key], update, patch };
}

export { requestOrigin };
