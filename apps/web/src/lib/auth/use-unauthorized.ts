"use client";

import { useEffect } from "react";

/**
 * Global 401 handling.
 *
 * Any `fetch` that receives a 401 (other than the auth endpoints themselves)
 * expires the session and routes the user to /logout. This keeps every module
 * consistent without each call site handling auth failures.
 *
 * Install once from the shell.
 */
export function useUnauthorizedHandler(onUnauthorized: () => void) {
  useEffect(() => {
    if (typeof window === "undefined") return;

    const originalFetch = window.fetch.bind(window);

    window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
      const response = await originalFetch(input, init);

      const url =
        typeof input === "string"
          ? input
          : input instanceof URL
            ? input.toString()
            : input.url;

      const isAuthEndpoint = url.includes("/api/auth/");
      if (response.status === 401 && !isAuthEndpoint) {
        onUnauthorized();
      }

      return response;
    };

    return () => {
      window.fetch = originalFetch;
    };
  }, [onUnauthorized]);
}
