"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/ui/icon";

type Theme = "dark" | "light";

/**
 * Theme state is shared across the whole product through the `nf-theme`
 * localStorage key — the marketing site at `/` writes the same key, so a
 * choice made there is honoured by the dashboard and vice versa.
 */
export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>("dark");

  useEffect(() => {
    const read = () => {
      setTheme(document.documentElement.dataset.theme === "light" ? "light" : "dark");
    };
    read();

    // Stay in sync if another tab (or the marketing site) changes the theme.
    const onStorage = (event: StorageEvent) => {
      if (event.key !== "nf-theme") return;
      const next: Theme = event.newValue === "light" ? "light" : "dark";
      document.documentElement.dataset.theme = next;
      setTheme(next);
    };

    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  function toggle() {
    const next: Theme = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("nf-theme", next);
    } catch {
      /* storage unavailable */
    }
    setTheme(next);
  }

  return (
    <button
      onClick={toggle}
      className="nf-icon-btn"
      aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
      title={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
    >
      <Icon name={theme === "dark" ? "sun" : "moon"} className="h-[15px] w-[15px]" />
    </button>
  );
}
