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
import { authService, readSecuritySettings } from "./service";
import type { AuthSession, LoginCredentials, LoginResult, SecuritySettings } from "./types";

type AuthStatus = "loading" | "authenticated" | "unauthenticated";

type AuthContextValue = {
  status: AuthStatus;
  session: AuthSession | null;
  user: AuthSession["user"] | null;
  settings: SecuritySettings;
  /** Milliseconds until expiry, refreshed every second. */
  msRemaining: number;
  /** True inside the configured warning window. */
  expiringSoon: boolean;
  error: string | null;
  login: (credentials: LoginCredentials) => Promise<LoginResult>;
  logout: (reason?: "manual" | "expired") => Promise<void>;
  renew: () => Promise<void>;
  expire: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

/** Broadcast channel + storage fallback keeps tabs in sync. */
const CHANNEL = "nf-auth";
const LOGOUT_REASON_KEY = "nf-logout-reason";

function broadcast(message: { type: "login" | "logout"; reason?: string }) {
  try {
    if ("BroadcastChannel" in window) {
      const channel = new BroadcastChannel(CHANNEL);
      channel.postMessage(message);
      channel.close();
    }
    window.localStorage.setItem(
      LOGOUT_REASON_KEY,
      message.type === "logout" ? (message.reason ?? "manual") : "",
    );
  } catch {
    /* ignore */
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>("loading");
  const [session, setSession] = useState<AuthSession | null>(null);
  const [settings, setSettings] = useState<SecuritySettings>(() => readSecuritySettings());
  const [now, setNow] = useState(() => Date.now());
  const [error, setError] = useState<string | null>(null);
  const loggingOut = useRef(false);

  const applySession = useCallback((next: AuthSession | null) => {
    setSession(next);
    setStatus(next ? "authenticated" : "unauthenticated");
  }, []);

  /* ---------------------------------------------------------------- */
  /* Initial validation — nothing protected renders until this settles */
  /* ---------------------------------------------------------------- */
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const current = await authService.session();
      if (cancelled) return;
      if (current) {
        applySession(current);
      } else {
        applySession(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [applySession]);

  /* Security settings can change in Admin while the app is open. */
  useEffect(() => {
    const sync = () => setSettings(readSecuritySettings());
    window.addEventListener("nf-security-changed", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("nf-security-changed", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  /* Tick for the countdown, paused when there is no session. */
  useEffect(() => {
    if (status !== "authenticated") return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [status]);

  const expire = useCallback(async () => {
    if (loggingOut.current) return;
    loggingOut.current = true;
    await authService.logout();
    broadcast({ type: "logout", reason: "expired" });
    applySession(null);
    loggingOut.current = false;
  }, [applySession]);

  const logout = useCallback(
    async (reason: "manual" | "expired" = "manual") => {
      if (loggingOut.current) return;
      loggingOut.current = true;
      await authService.logout();
      // Clear sensitive client caches owned by the app.
      try {
        window.sessionStorage.clear();
        window.localStorage.removeItem("nf-command-history");
        window.localStorage.setItem(LOGOUT_REASON_KEY, reason);
      } catch {
        /* ignore */
      }
      broadcast({ type: "logout", reason });
      applySession(null);
      loggingOut.current = false;
    },
    [applySession],
  );

  const login = useCallback(
    async (credentials: LoginCredentials) => {
      setError(null);
      const result = await authService.login(credentials);
      if (result.ok) {
        applySession(result.session);
        broadcast({ type: "login" });
        setNow(Date.now());
      } else {
        setError(result.error);
      }
      return result;
    },
    [applySession],
  );

  const renew = useCallback(async () => {
    const next = await authService.renew();
    if (next) {
      applySession(next);
      setNow(Date.now());
    } else {
      await expire();
    }
  }, [applySession, expire]);

  /* Multi-tab synchronisation. */
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== LOGOUT_REASON_KEY) return;
      if (event.newValue) {
        applySession(null);
      } else {
        // Another tab signed in — revalidate rather than trust the event.
        void authService.session().then((next) => applySession(next));
      }
    };

    let channel: BroadcastChannel | null = null;
    if ("BroadcastChannel" in window) {
      channel = new BroadcastChannel(CHANNEL);
      channel.onmessage = (event: MessageEvent<{ type: string }>) => {
        if (event.data?.type === "logout") {
          applySession(null);
        } else if (event.data?.type === "login") {
          void authService.session().then((next) => applySession(next));
        }
      };
    }

    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener("storage", onStorage);
      channel?.close();
    };
  }, [applySession]);

  const msRemaining = useMemo(() => {
    if (!session) return 0;
    return Math.max(0, new Date(session.expiresAt).getTime() - now);
  }, [session, now]);

  const expiringSoon = useMemo(() => {
    if (!session) return false;
    return msRemaining > 0 && msRemaining <= settings.expiryWarningMinutes * 60_000;
  }, [session, msRemaining, settings.expiryWarningMinutes]);

  /* Auto-expire when the countdown reaches zero. */
  useEffect(() => {
    if (status !== "authenticated" || !session) return;
    if (msRemaining === 0) {
      void expire();
    }
  }, [status, session, msRemaining, expire]);

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      session,
      user: session?.user ?? null,
      settings,
      msRemaining,
      expiringSoon,
      error,
      login,
      logout,
      renew,
      expire,
    }),
    [status, session, settings, msRemaining, expiringSoon, error, login, logout, renew, expire],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}

/** Convenience hook for role checks in menu building and guards. */
export function usePermissions() {
  const { user } = useAuth();
  return useMemo(
    () => ({
      isAuthenticated: Boolean(user),
      isSuperAdmin: user?.roleId === "role-super-admin",
      canAccessAdmin:
        user?.roleId === "role-super-admin" || user?.roleId === "role-platform-admin",
    }),
    [user],
  );
}

export { LOGOUT_REASON_KEY };
