"use client";

import { useEffect, useState } from "react";

/**
 * Reads the centrally configured navigation modules written by the Admin
 * module. The Admin store persists non-sensitive configuration to
 * localStorage; the shell subscribes so that enabling, disabling or reordering
 * a module is reflected immediately without a rebuild.
 *
 * A real deployment would fetch this from the configuration API at boot; the
 * shape returned here is deliberately identical.
 */
export type ShellModule = {
  id: string;
  label: string;
  icon: string;
  order: number;
  route: string;
  enabled: boolean;
  maintenance: boolean;
  parent?: string | null;
};

const STORAGE_KEY = "nf-admin-config-v1";

export function useConfiguredNav(): ShellModule[] | null {
  const [modules, setModules] = useState<ShellModule[] | null>(null);

  useEffect(() => {
    function read() {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) {
          setModules(null);
          return;
        }
        const parsed = JSON.parse(raw) as { modules?: ShellModule[] };
        if (!Array.isArray(parsed.modules) || parsed.modules.length === 0) {
          setModules(null);
          return;
        }
        setModules(
          [...parsed.modules]
            .filter((module) => !module.parent)
            .sort((a, b) => a.order - b.order),
        );
      } catch {
        setModules(null);
      }
    }

    read();
    window.addEventListener("storage", read);
    window.addEventListener("nf-config-changed", read);
    return () => {
      window.removeEventListener("storage", read);
      window.removeEventListener("nf-config-changed", read);
    };
  }, []);

  return modules;
}
