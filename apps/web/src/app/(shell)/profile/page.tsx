"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, TextInput, Select, Toggle } from "@/components/projects/wizard/fields";
import { AdminPanel, FieldGrid, SubTabs, StatusPill } from "@/components/admin/ui/admin-ui";
import { UserAvatar } from "@/components/auth/user-menu";
import { useAuth } from "@/lib/auth/context";

type Tab = "overview" | "account" | "preferences" | "security";

const tabs: { id: Tab; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "account", label: "Account" },
  { id: "preferences", label: "Preferences" },
  { id: "security", label: "Security & Sessions" },
];

function ProfileContent() {
  const params = useSearchParams();
  const { user, session, settings, logout, renew, msRemaining } = useAuth();
  const initial = (params.get("tab") as Tab | null) ?? "overview";
  const [tab, setTab] = useState<Tab>(tabs.some((t) => t.id === initial) ? initial : "overview");

  const [displayName, setDisplayName] = useState(user?.fullName ?? "");
  const [department, setDepartment] = useState(user?.department ?? "");
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [digest, setDigest] = useState(false);
  const [compact, setCompact] = useState(false);

  if (!user) return null;

  const minutesLeft = Math.max(0, Math.round(msRemaining / 60000));

  return (
    <>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <UserAvatar
            size={52}
            initials={user.initials}
            name={user.fullName}
            avatarUrl={user.avatarUrl}
            className="ring-2 ring-line-strong"
          />
          <div className="min-w-0">
            <h1 className="text-[23px] font-semibold leading-tight tracking-[-0.03em] text-ink">
              {user.fullName}
            </h1>
            <p className="mt-0.5 text-[12.5px] text-muted">{user.email}</p>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              <Badge tone="brand" dot>
                {user.role}
              </Badge>
              <StatusPill status={user.accountStatus} />
              <span className="font-mono text-[9.5px] text-subtle">{user.id}</span>
            </div>
          </div>
        </div>
        <Button
          size="md"
          onClick={async () => {
            await logout("manual");
            window.location.assign("/login?reason=logout");
          }}
        >
          <Icon name="logout" className="h-3.5 w-3.5" />
          Sign out
        </Button>
      </div>

      <div className="nf-card overflow-hidden">
        <SubTabs
          ariaLabel="Profile sections"
          tabs={tabs}
          active={tab}
          onChange={setTab}
          className="px-3 pt-1"
        />

        {tab === "overview" ? (
          <div className="grid gap-3 p-3 lg:grid-cols-2">
            <AdminPanel icon="user" title="Identity" subtitle="Directory record">
              <FieldGrid
                rows={[
                  ["Full name", user.fullName],
                  ["Email", user.email],
                  ["Role", user.role],
                  ["Department", user.department],
                  ["Account status", <StatusPill key="s" status={user.accountStatus} />],
                  ["User ID", <span key="id" className="font-mono text-[10px]">{user.id}</span>],
                ]}
              />
            </AdminPanel>
            <AdminPanel
              icon="shield-check"
              title="Current session"
              subtitle="Signed in on this device"
            >
              <FieldGrid
                rows={[
                  ["Session ID", <span key="sid" className="font-mono text-[9.5px]">{session?.sessionId.slice(0, 18)}…</span>],
                  ["Method", session?.method ?? "—"],
                  ["Issued", session ? new Date(session.issuedAt).toLocaleString() : "—"],
                  ["Expires", session ? new Date(session.expiresAt).toLocaleString() : "—"],
                  ["Time remaining", `${minutesLeft} min`],
                  ["Inactivity timeout", `${settings.sessionTimeoutMinutes} min`],
                ]}
              />
            </AdminPanel>
          </div>
        ) : null}

        {tab === "account" ? (
          <div className="grid gap-3 p-3 lg:grid-cols-2">
            <AdminPanel icon="settings" title="Profile details">
              <div className="space-y-2.5">
                <Field label="Display name" htmlFor="profile-name">
                  <TextInput
                    id="profile-name"
                    value={displayName}
                    onChange={(event) => setDisplayName(event.target.value)}
                  />
                </Field>
                <Field label="Department">
                  <TextInput
                    value={department}
                    onChange={(event) => setDepartment(event.target.value)}
                  />
                </Field>
                <Field label="Language">
                  <Select
                    value="en-GB"
                    onChange={() => undefined}
                    options={[{ value: "en-GB", label: "English (UK)" }]}
                    ariaLabel="Language"
                  />
                </Field>
                <p className="text-[9.5px] leading-relaxed text-subtle">
                  Profile changes are written to the identity directory. In this demo build the
                  form is local only and does not persist across reloads.
                </p>
              </div>
            </AdminPanel>
            <AdminPanel icon="bell" title="Notifications">
              <div className="space-y-2">
                <div className="rounded-lg border border-line bg-elevated/30 p-2.5">
                  <Toggle
                    compact={false}
                    checked={emailAlerts}
                    onChange={setEmailAlerts}
                    label="Email alerts"
                    hint="Gate decisions and failures assigned to you."
                  />
                </div>
                <div className="rounded-lg border border-line bg-elevated/30 p-2.5">
                  <Toggle
                    compact={false}
                    checked={digest}
                    onChange={setDigest}
                    label="Daily digest"
                    hint="One summary email each morning."
                  />
                </div>
              </div>
            </AdminPanel>
          </div>
        ) : null}

        {tab === "preferences" ? (
          <div className="grid gap-3 p-3 lg:grid-cols-2">
            <AdminPanel icon="sliders" title="Interface">
              <div className="space-y-2">
                <div className="rounded-lg border border-line bg-elevated/30 p-2.5">
                  <Toggle
                    compact={false}
                    checked={compact}
                    onChange={setCompact}
                    label="Compact density"
                    hint="Shows more rows per screen in tables."
                  />
                </div>
                <Field label="Default landing page">
                  <Select
                    value="/dashboard"
                    onChange={() => undefined}
                    options={[
                      { value: "/dashboard", label: "Dashboard" },
                      { value: "/projects", label: "Projects" },
                      { value: "/runs", label: "Workflows" },
                    ]}
                    ariaLabel="Default landing page"
                  />
                </Field>
              </div>
            </AdminPanel>
            <AdminPanel icon="globe" title="Locale">
              <FieldGrid
                rows={[
                  ["Time zone", "Europe/London"],
                  ["Date format", "DD MMM YYYY"],
                  ["Time format", "24-hour"],
                  ["Currency", "USD"],
                ]}
                columns={2}
              />
            </AdminPanel>
          </div>
        ) : null}

        {tab === "security" ? (
          <div className="grid gap-3 p-3 lg:grid-cols-2">
            <AdminPanel icon="shield-check" title="Authentication">
              <FieldGrid
                rows={[
                  ["Password", "Last changed 42 days ago"],
                  ["MFA", settings.mfaRequired ? "Required" : "Optional · not enrolled"],
                  ["Recovery email", user.email],
                  ["Failed attempts", "0 of " + settings.failedLoginLimit],
                ]}
              />
              <div className="mt-2 flex flex-wrap gap-2">
                <Button size="sm">
                  <Icon name="lock" className="h-3.5 w-3.5" />
                  Change password
                </Button>
                <Button size="sm">
                  <Icon name="shield" className="h-3.5 w-3.5" />
                  Enrol MFA
                </Button>
              </div>
            </AdminPanel>

            <AdminPanel icon="clock" title="Sessions" subtitle="Active devices">
              <ul className="divide-y divide-line rounded-lg border border-line">
                {[
                  {
                    device: "This browser",
                    detail: "macOS · Microsoft Edge",
                    current: true,
                  },
                  {
                    device: "MacBook Pro",
                    detail: "macOS · Safari · signed in 2h ago",
                    current: false,
                  },
                ].map((item) => (
                  <li key={item.device} className="flex items-center gap-2 px-2.5 py-2">
                    <Icon name="monitor" className="h-3.5 w-3.5 shrink-0 text-subtle" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[10.5px] font-medium text-ink">
                        {item.device}
                        {item.current ? (
                          <span className="ml-1.5 text-[9px] font-normal text-success">
                            current
                          </span>
                        ) : null}
                      </p>
                      <p className="truncate text-[9px] text-subtle">{item.detail}</p>
                    </div>
                    {!item.current ? (
                      <button
                        type="button"
                        className="shrink-0 text-[9.5px] font-medium text-danger hover:underline"
                      >
                        Revoke
                      </button>
                    ) : null}
                  </li>
                ))}
              </ul>

              <div className="mt-2 flex flex-wrap items-center gap-2">
                <Button size="sm" onClick={() => void renew()}>
                  <Icon name="refresh" className="h-3.5 w-3.5" />
                  Extend this session
                </Button>
                <span className="text-[9.5px] text-subtle">
                  {minutesLeft} minutes remaining
                </span>
              </div>

              <p className="mt-2 text-[9px] leading-relaxed text-subtle">
                Sessions are invalidated server-side on sign-out. Revoking other devices
                requires the backend session store.
              </p>
            </AdminPanel>
          </div>
        ) : null}
      </div>
    </>
  );
}

export default function ProfilePage() {
  return (
    <Suspense
      fallback={<div className="nf-card p-6 text-[12px] text-muted">Loading profile…</div>}
    >
      <ProfileContent />
    </Suspense>
  );
}
