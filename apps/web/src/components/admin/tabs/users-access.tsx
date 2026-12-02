"use client";

import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, TextInput, Select, Toggle, Chip } from "@/components/projects/wizard/fields";
import {
  AdminEmpty,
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
  type FormErrors,
} from "../ui/management-table";
import { currentActor, useAdminConfig } from "../config/store";
import {
  permissionActions,
  permissionModules,
  type AccessPolicy,
  type AdminUser,
  type Group,
  type PermissionAction,
  type Role,
} from "../config/types";

type SubTab = "users" | "roles" | "permissions" | "groups" | "invitations" | "policies";

const subTabs: { id: SubTab; label: string }[] = [
  { id: "users", label: "Users" },
  { id: "roles", label: "Roles" },
  { id: "permissions", label: "Permissions" },
  { id: "groups", label: "Groups" },
  { id: "invitations", label: "Invitations" },
  { id: "policies", label: "Access Policies" },
];

const departments = [
  "Platform",
  "Engineering",
  "Architecture",
  "Business Analysis",
  "Quality",
  "Security",
  "Operations",
  "Product",
  "Programme",
  "Audit",
];

const authMethods = [
  { value: "sso", label: "Corporate SSO", icon: "lock" },
  { value: "google", label: "Google", icon: "globe" },
  { value: "saml", label: "SAML 2.0", icon: "shield" },
  { value: "password", label: "Password", icon: "key" as string },
];

function emptyUser(defaultRole: string): AdminUser {
  return {
    id: `USR-${Math.floor(Math.random() * 900 + 100)}`,
    firstName: "",
    lastName: "",
    email: "",
    avatar: "",
    employeeId: "",
    organisation: "Northwind Labs",
    department: "Engineering",
    designation: "",
    roleId: defaultRole,
    groupIds: [],
    projectIds: ["customer-portal"],
    status: "invited",
    authMethod: "sso",
    mfa: "enabled",
    lastLogin: "—",
    createdAt: new Date().toISOString().slice(0, 10),
  };
}

function emptyRole(): Role {
  return {
    id: `role-${Date.now()}`,
    name: "",
    description: "",
    permissions: {},
    accessibleModules: ["Dashboard"],
    accessibleProjects: ["customer-portal"],
    accessibleEnvironments: ["development"],
    approvalAuthority: false,
    agentExecution: false,
    deployment: false,
    administrative: false,
    status: "active",
    system: false,
    userCount: 0,
  };
}

export function UsersAccessTab() {
  const { config, update, patch, audit, can } = useAdminConfig();
  const [tab, setTab] = useState<SubTab>("users");

  const [userDrawer, setUserDrawer] = useState<{ open: boolean; mode: "create" | "edit"; user: AdminUser } | null>(null);
  const [userErrors, setUserErrors] = useState<FormErrors>({});
  const [roleDrawer, setRoleDrawer] = useState<{ open: boolean; role: Role } | null>(null);
  const [groupDrawer, setGroupDrawer] = useState<Group | null>(null);
  const [policyDrawer, setPolicyDrawer] = useState<AccessPolicy | null>(null);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("role-viewer");
  const [confirm, setConfirm] = useState<{
    title: string;
    detail: string;
    label: string;
    action: () => void;
  } | null>(null);
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const roleName = (id: string) => config.roles.find((role) => role.id === id)?.name ?? "—";

  const filteredUsers = useMemo(
    () =>
      config.users.filter((user) => {
        if (roleFilter !== "all" && user.roleId !== roleFilter) return false;
        if (statusFilter !== "all" && user.status !== statusFilter) return false;
        return true;
      }),
    [config.users, roleFilter, statusFilter],
  );

  /* ---------------- user columns ---------------- */

  const userColumns: Column<AdminUser>[] = [
    {
      key: "user",
      label: "User",
      width: "26%",
      render: (user) => (
        <span className="flex min-w-0 items-center gap-2">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-line bg-elevated text-[8.5px] font-semibold text-muted">
            {user.avatar || `${user.firstName[0] ?? ""}${user.lastName[0] ?? ""}`}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-[10.5px] font-medium text-ink">
              {user.firstName} {user.lastName}
            </span>
            <span className="block truncate text-[9px] text-subtle">{user.email}</span>
          </span>
        </span>
      ),
      sortValue: (user) => `${user.firstName} ${user.lastName}`,
      searchValue: (user) => `${user.firstName} ${user.lastName} ${user.email} ${user.employeeId}`,
    },
    {
      key: "role",
      label: "Role",
      width: "18%",
      render: (user) => <span className="truncate">{roleName(user.roleId)}</span>,
      sortValue: (user) => roleName(user.roleId),
      searchValue: (user) => roleName(user.roleId),
      hideBelow: "md",
    },
    {
      key: "department",
      label: "Department",
      width: "16%",
      render: (user) => <span className="truncate">{user.department}</span>,
      sortValue: (user) => user.department,
      hideBelow: "lg",
    },
    {
      key: "mfa",
      label: "MFA",
      width: "10%",
      render: (user) => <StatusPill status={user.mfa} label={user.mfa === "enforced" ? "Enforced" : user.mfa === "enabled" ? "On" : "Off"} dot={false} />,
      sortValue: (user) => user.mfa,
      hideBelow: "lg",
    },
    {
      key: "status",
      label: "Status",
      width: "12%",
      render: (user) => <StatusPill status={user.status} />,
      sortValue: (user) => user.status,
      searchValue: (user) => user.status,
    },
    {
      key: "lastLogin",
      label: "Last Login",
      width: "16%",
      align: "right",
      render: (user) => <span className="text-[9.5px] text-subtle">{user.lastLogin}</span>,
      sortValue: (user) => user.lastLogin,
      hideBelow: "md",
    },
  ];

  function openCreateUser() {
    setUserErrors({});
    setUserDrawer({ open: true, mode: "create", user: emptyUser(config.roles[0]?.id ?? "") });
  }

  function openEditUser(user: AdminUser) {
    setUserErrors({});
    setUserDrawer({ open: true, mode: "edit", user: { ...user } });
  }

  function saveUser() {
    if (!userDrawer) return;
    const user = userDrawer.user;
    const errors: FormErrors = {};
    if (!user.firstName.trim()) errors.firstName = "First name is required.";
    if (!user.lastName.trim()) errors.lastName = "Last name is required.";
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(user.email)) errors.email = "Enter a valid email address.";
    if (config.users.some((row) => row.email === user.email && row.id !== user.id)) {
      errors.email = "That email is already in use.";
    }
    if (!user.designation.trim()) errors.designation = "Designation is required.";
    if (Object.keys(errors).length) {
      setUserErrors(errors);
      return;
    }

    const payload = {
      ...user,
      avatar: `${user.firstName[0] ?? ""}${user.lastName[0] ?? ""}`.toUpperCase(),
    };

    if (userDrawer.mode === "create") {
      update("users", (rows) => [payload, ...rows], {
        action: "User created",
        resourceType: "User",
        resourceId: `${payload.firstName} ${payload.lastName}`,
        origin: "Admin · Users & Access",
      });
    } else {
      update(
        "users",
        (rows) => rows.map((row) => (row.id === payload.id ? payload : row)),
        {
          action: "User updated",
          resourceType: "User",
          resourceId: payload.id,
          origin: "Admin · Users & Access",
          updated: `${payload.roleId} · ${payload.status}`,
        },
      );
    }
    setUserDrawer(null);
  }

  function toggleUserStatus(user: AdminUser) {
    const next = user.status === "active" ? "suspended" : "active";
    update(
      "users",
      (rows) => rows.map((row) => (row.id === user.id ? { ...row, status: next } : row)),
      {
        action: next === "active" ? "User activated" : "User deactivated",
        resourceType: "User",
        resourceId: user.email,
        origin: "Admin · Users & Access",
        previous: user.status,
        updated: next,
      },
    );
  }

  function resetPassword(user: AdminUser) {
    audit({
      action: "Password reset requested",
      resourceType: "User",
      resourceId: user.email,
      origin: "Admin · Users & Access",
      updated: "Reset link sent (no password stored)",
    });
  }

  function revokeSessions(user: AdminUser) {
    audit({
      action: "Sessions revoked",
      resourceType: "User",
      resourceId: user.email,
      origin: "Admin · Users & Access",
      updated: "0 active sessions",
    });
  }

  function exportUsers() {
    const header = "ID,Name,Email,Role,Department,Status,MFA,Last Login\n";
    const body = filteredUsers
      .map((user) =>
        [
          user.id,
          `${user.firstName} ${user.lastName}`,
          user.email,
          roleName(user.roleId),
          user.department,
          user.status,
          user.mfa,
          user.lastLogin,
        ]
          .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
          .join(","),
      )
      .join("\n");
    const blob = new Blob([header + body], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "nexforge-users.csv";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    audit({
      action: "User list exported",
      resourceType: "User",
      resourceId: `${filteredUsers.length} rows`,
      origin: "Admin · Users & Access",
    });
  }

  /* ---------------- roles ---------------- */

  function saveRole(role: Role) {
    if (!role.name.trim()) return;
    const exists = config.roles.some((row) => row.id === role.id);
    update(
      "roles",
      (rows) => (exists ? rows.map((row) => (row.id === role.id ? role : row)) : [role, ...rows]),
      {
        action: exists ? "Role updated" : "Custom role created",
        resourceType: "Role",
        resourceId: role.name,
        origin: "Admin · Roles",
        updated: `${Object.keys(role.permissions).length} modules configured`,
      },
    );
    setRoleDrawer(null);
  }

  function togglePermission(role: Role, module: string, action: PermissionAction) {
    const current = role.permissions[module] ?? [];
    const granted = current.includes(action);
    const permissions = {
      ...role.permissions,
      [module]: granted
        ? current.filter((item) => item !== action)
        : [...current, action],
    };
    setRoleDrawer((open) => (open ? { ...open, role: { ...open.role, permissions } } : open));
  }

  const [permissionRoleId, setPermissionRoleId] = useState(config.roles[0]?.id ?? "");
  /** Draft matrix for the inline Permissions tab; committed on Save. */
  const [permissionDraft, setPermissionDraft] = useState<Role | null>(null);
  const permissionRole =
    (permissionDraft && permissionDraft.id === permissionRoleId ? permissionDraft : null) ??
    config.roles.find((role) => role.id === permissionRoleId) ??
    config.roles[0];

  function grantPermission(module: string, action: PermissionAction) {
    setPermissionDraft((current) => {
      const source =
        current && current.id === permissionRoleId
          ? current
          : (config.roles.find((role) => role.id === permissionRoleId) ?? config.roles[0]);
      if (!source) return current;
      const granted = (source.permissions[module] ?? []).includes(action);
      return {
        ...source,
        permissions: {
          ...source.permissions,
          [module]: granted
            ? (source.permissions[module] ?? []).filter((item) => item !== action)
            : [...(source.permissions[module] ?? []), action],
        },
      };
    });
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">
            Users & Access
          </h2>
          <p className="mt-0.5 text-[11.5px] text-muted">
            Manage identities, roles, permissions and access policy for the platform.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <Button size="sm" onClick={exportUsers}>
            <Icon name="download" className="h-3.5 w-3.5" />
            Export
          </Button>
          <Button size="sm" onClick={() => setInviteOpen(true)}>
            <Icon name="mail" className="h-3.5 w-3.5" />
            Invite User
          </Button>
          <Button variant="primary" size="sm" onClick={openCreateUser}>
            <Icon name="plus" className="h-3.5 w-3.5" />
            Create User
          </Button>
        </div>
      </div>

      <div className="nf-card overflow-hidden">
        <SubTabs
          ariaLabel="Users and access sections"
          tabs={subTabs.map((item) => ({
            ...item,
            count:
              item.id === "users"
                ? config.users.length
                : item.id === "roles"
                  ? config.roles.length
                  : item.id === "groups"
                    ? config.groups.length
                    : item.id === "invitations"
                      ? config.invitations.length
                      : item.id === "policies"
                        ? config.accessPolicies.length
                        : undefined,
          }))}
          active={tab}
          onChange={setTab}
          className="px-3 pt-1"
        />

        {tab === "users" ? (
          <ManagementTable
            rows={filteredUsers}
            columns={userColumns}
            searchPlaceholder="Search users by name, email or role…"
            pageSize={8}
            filters={[
              {
                value: roleFilter,
                ariaLabel: "Filter by role",
                onChange: setRoleFilter,
                options: [
                  { value: "all", label: "All roles" },
                  ...config.roles.map((role) => ({ value: role.id, label: role.name })),
                ],
              },
              {
                value: statusFilter,
                ariaLabel: "Filter by status",
                onChange: setStatusFilter,
                options: [
                  { value: "all", label: "All statuses" },
                  { value: "active", label: "Active" },
                  { value: "invited", label: "Invited" },
                  { value: "suspended", label: "Suspended" },
                ],
              },
            ]}
            emptyTitle="No users match those filters"
            onRowClick={openEditUser}
            actions={[
              { label: "Edit user", icon: "edit", onClick: openEditUser },
              {
                label: "Reset password",
                icon: "lock",
                onClick: resetPassword,
                hidden: (user) => user.authMethod !== "password",
              },
              { label: "Revoke sessions", icon: "x", onClick: revokeSessions },
              {
                label: "Deactivate",
                icon: "lock",
                danger: true,
                hidden: (user) => user.status !== "active",
                onClick: (user) =>
                  setConfirm({
                    title: `Deactivate ${user.firstName} ${user.lastName}?`,
                    detail:
                      "The account loses access immediately and all sessions are revoked. The user record is retained for audit.",
                    label: "Deactivate user",
                    action: () => toggleUserStatus(user),
                  }),
              },
              {
                label: "Activate",
                icon: "check-circle",
                hidden: (user) => user.status === "active",
                onClick: toggleUserStatus,
              },
            ]}
          />
        ) : null}

        {tab === "roles" ? (
          <div className="p-3">
            <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
              {config.roles.map((role) => (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => setRoleDrawer({ open: true, role: { ...role } })}
                  className="flex flex-col rounded-xl border border-line bg-elevated/20 p-3 text-left transition-colors hover:border-brand/40 hover:bg-elevated/40"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-brand/25 bg-brand-soft text-brand">
                      <Icon name={role.administrative ? "shield-check" : "users"} className="h-3.5 w-3.5" />
                    </span>
                    <div className="flex items-center gap-1">
                      {role.system ? (
                        <Badge tone="neutral" className="px-1.5 py-[1px] text-[8.5px]">
                          System
                        </Badge>
                      ) : (
                        <Badge tone="brand" className="px-1.5 py-[1px] text-[8.5px]">
                          Custom
                        </Badge>
                      )}
                      <StatusPill status={role.status} />
                    </div>
                  </div>
                  <p className="mt-2 text-[11.5px] font-semibold text-ink">{role.name}</p>
                  <p className="mt-0.5 line-clamp-2 text-[9.5px] leading-snug text-subtle">
                    {role.description}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-1 border-t border-line pt-2 text-[9px] text-subtle">
                    <span className="tnum">{role.userCount} users</span>
                    <span aria-hidden>·</span>
                    <span className="tnum">
                      {Object.values(role.permissions).reduce(
                        (sum, actions) => sum + actions.length,
                        0,
                      )}{" "}
                      grants
                    </span>
                    {role.approvalAuthority ? (
                      <>
                        <span aria-hidden>·</span>
                        <span className="text-brand">Approver</span>
                      </>
                    ) : null}
                  </div>
                </button>
              ))}

              <button
                type="button"
                onClick={() => setRoleDrawer({ open: true, role: emptyRole() })}
                className="flex min-h-[132px] flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-line-strong p-3 text-center transition-colors hover:border-brand/40 hover:bg-brand-soft"
              >
                <Icon name="plus" className="h-4 w-4 text-brand" />
                <span className="text-[11px] font-medium text-ink">Create custom role</span>
                <span className="text-[9.5px] text-subtle">Start with an empty permission matrix</span>
              </button>
            </div>
          </div>
        ) : null}

        {tab === "permissions" && permissionRole ? (
          <div className="p-3">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <span className="text-[10.5px] text-subtle">Role</span>
              <Select
                value={permissionRole.id}
                onChange={setPermissionRoleId}
                options={config.roles.map((role) => ({
                  value: role.id,
                  label: role.name,
                }))}
                ariaLabel="Role to configure"
                className="w-[220px]"
              />
              <Badge tone="brand">
                {Object.values(permissionRole.permissions).reduce(
                  (sum, actions) => sum + actions.length,
                  0,
                )}{" "}
                grants
              </Badge>
              <span className="ml-auto text-[9.5px] text-subtle">
                Changes are saved to the role when you publish the configuration.
              </span>
            </div>

            <div className="overflow-x-auto rounded-lg border border-line">
              <table className="w-full min-w-[820px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-line bg-elevated/20">
                    <th className="sticky left-0 z-10 bg-surface px-3 py-2 text-[9.5px] font-medium text-subtle">
                      Module
                    </th>
                    {permissionActions.map((action) => (
                      <th
                        key={action}
                        className="px-1.5 py-2 text-center text-[9px] font-medium capitalize text-subtle"
                      >
                        {action}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {permissionModules.map((module) => (
                    <tr key={module} className="hover:bg-elevated/20">
                      <td className="sticky left-0 z-10 bg-surface px-3 py-1.5 text-[10.5px] font-medium text-ink">
                        {module}
                      </td>
                      {permissionActions.map((action) => {
                        const granted = (permissionRole.permissions[module] ?? []).includes(action);
                        return (
                          <td key={action} className="px-1.5 py-1.5 text-center">
                            <button
                              type="button"
                              onClick={() => grantPermission(module, action)}
                              aria-label={`${granted ? "Revoke" : "Grant"} ${action} on ${module}`}
                              aria-pressed={granted}
                              className={cn(
                                "mx-auto flex h-4 w-4 items-center justify-center rounded border transition-colors",
                                granted
                                  ? "border-success bg-success text-white"
                                  : "border-line-strong bg-surface hover:border-brand",
                              )}
                            >
                              {granted ? (
                                <Icon name="check" className="h-2.5 w-2.5" strokeWidth={3} />
                              ) : null}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
              <p className="flex items-center gap-1.5 text-[9.5px] text-subtle">
                <Icon name="info" className="h-3 w-3" />
                Permissions are enforced by the service layer; hidden UI alone is not a control.
              </p>
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  const role = permissionRole;
                  update(
                    "roles",
                    (rows) => rows.map((row) => (row.id === role.id ? role : row)),
                    {
                      action: "Permission matrix updated",
                      resourceType: "Role",
                      resourceId: role.name,
                      origin: "Admin · Permissions",
                      updated: `${Object.values(role.permissions).reduce(
                        (sum, actions) => sum + actions.length,
                        0,
                      )} grants`,
                    },
                  );
                  setPermissionDraft(null);
                }}
              >
                <Icon name="save" className="h-3.5 w-3.5" />
                Save permissions
              </Button>
            </div>
          </div>
        ) : null}

        {tab === "groups" ? (
          <div className="grid gap-2 p-3 sm:grid-cols-2 xl:grid-cols-3">
            {config.groups.map((group) => (
              <button
                key={group.id}
                type="button"
                onClick={() => setGroupDrawer({ ...group })}
                className="flex flex-col rounded-xl border border-line bg-elevated/20 p-3 text-left transition-colors hover:border-brand/40"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-brand/25 bg-brand-soft text-brand">
                    <Icon name="users" className="h-3.5 w-3.5" />
                  </span>
                  <Badge tone="neutral" className="px-1.5 py-[1px] text-[8.5px]">
                    {group.memberIds.length} members
                  </Badge>
                </div>
                <p className="mt-2 text-[11.5px] font-semibold text-ink">{group.name}</p>
                <p className="mt-0.5 line-clamp-2 text-[9.5px] leading-snug text-subtle">
                  {group.description}
                </p>
                <p className="mt-2 border-t border-line pt-2 text-[9px] text-subtle">
                  Role: <span className="text-muted">{roleName(group.roleId)}</span> · {group.scope}
                </p>
              </button>
            ))}
          </div>
        ) : null}

        {tab === "invitations" ? (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5">
              <p className="text-[10.5px] text-subtle">
                {config.invitations.filter((row) => row.status === "pending").length} pending
                invitations
              </p>
              <Button size="sm" onClick={() => setInviteOpen(true)}>
                <Icon name="mail" className="h-3.5 w-3.5" />
                Invite User
              </Button>
            </div>
            <div className="divide-y divide-line border-t border-line">
              {config.invitations.map((invitation) => (
                <div
                  key={invitation.id}
                  className="flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2"
                >
                  <span className="min-w-[180px] flex-1 truncate text-[10.5px] text-ink">
                    {invitation.email}
                  </span>
                  <span className="shrink-0 text-[9.5px] text-muted">
                    {roleName(invitation.roleId)}
                  </span>
                  <span className="shrink-0 text-[9px] text-subtle">
                    expires {invitation.expiresAt}
                  </span>
                  <StatusPill status={invitation.status} />
                  {invitation.status === "pending" ? (
                    <button
                      type="button"
                      onClick={() => {
                        update(
                          "invitations",
                          (rows) =>
                            rows.map((row) =>
                              row.id === invitation.id ? { ...row, status: "revoked" } : row,
                            ),
                          {
                            action: "Invitation revoked",
                            resourceType: "Invitation",
                            resourceId: invitation.email,
                            origin: "Admin · Invitations",
                          },
                        );
                      }}
                      className="text-[9.5px] font-medium text-danger hover:underline"
                    >
                      Revoke
                    </button>
                  ) : null}
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {tab === "policies" ? (
          <div className="space-y-2 p-3">
            {config.accessPolicies.map((policy) => (
              <div
                key={policy.id}
                className="rounded-xl border border-line bg-elevated/20 p-3"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-[11.5px] font-semibold text-ink">{policy.name}</p>
                  <StatusPill status={policy.status} />
                  <span className="ml-auto flex flex-wrap gap-1">
                    {policy.roleIds.slice(0, 3).map((id) => (
                      <span
                        key={id}
                        className="rounded border border-line bg-surface px-1.5 py-0.5 text-[9px] text-muted"
                      >
                        {roleName(id)}
                      </span>
                    ))}
                    {policy.roleIds.length > 3 ? (
                      <span className="text-[9px] text-subtle">
                        +{policy.roleIds.length - 3}
                      </span>
                    ) : null}
                  </span>
                </div>
                <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-[9.5px] text-subtle sm:grid-cols-4">
                  <span>Session {policy.sessionTimeoutMinutes}m</span>
                  <span>{policy.maxConcurrentSessions} sessions</span>
                  <span>MFA {policy.mfaRequired ? "required" : "optional"}</span>
                  <span>Lockout {policy.lockoutThreshold} / {policy.lockoutMinutes}m</span>
                </div>
                <div className="mt-2 flex items-center gap-2 border-t border-line pt-2">
                  <p className="min-w-0 flex-1 truncate text-[9px] text-subtle">
                    {policy.ipAllowlist.length
                      ? `IP allowlist: ${policy.ipAllowlist.join(", ")}`
                      : "No IP allowlist"}
                  </p>
                  <button
                    type="button"
                    onClick={() => setPolicyDrawer({ ...policy })}
                    className="text-[9.5px] font-medium text-brand hover:text-brand-strong"
                  >
                    Configure
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : null}
      </div>

      {!can("Admin", "manage") ? (
        <ProtectedNote>
          Your role cannot manage access policy. Fields are read-only in this session.
        </ProtectedNote>
      ) : null}

      {/* ------------------------------ drawers ------------------------------ */}

      {userDrawer ? (
        <ConfigDrawer
          open={userDrawer.open}
          onClose={() => setUserDrawer(null)}
          title={userDrawer.mode === "create" ? "Create user" : "Edit user"}
          subtitle={`ID ${userDrawer.user.id} · generated automatically`}
          width={620}
          footer={
            <Button variant="primary" size="sm" onClick={saveUser}>
              <Icon name="save" className="h-3.5 w-3.5" />
              {userDrawer.mode === "create" ? "Create user" : "Save changes"}
            </Button>
          }
        >
          <div className="space-y-3">
            <div className="grid gap-2.5 sm:grid-cols-2">
              <Field label="First name" htmlFor="user-first" required>
                <TextInput
                  id="user-first"
                  value={userDrawer.user.firstName}
                  onChange={(event) =>
                    setUserDrawer({
                      ...userDrawer,
                      user: { ...userDrawer.user, firstName: event.target.value },
                    })
                  }
                  invalid={Boolean(userErrors.firstName)}
                />
                {userErrors.firstName ? (
                  <p className="mt-1 text-[9.5px] text-danger">{userErrors.firstName}</p>
                ) : null}
              </Field>
              <Field label="Last name" htmlFor="user-last" required>
                <TextInput
                  id="user-last"
                  value={userDrawer.user.lastName}
                  onChange={(event) =>
                    setUserDrawer({
                      ...userDrawer,
                      user: { ...userDrawer.user, lastName: event.target.value },
                    })
                  }
                  invalid={Boolean(userErrors.lastName)}
                />
                {userErrors.lastName ? (
                  <p className="mt-1 text-[9.5px] text-danger">{userErrors.lastName}</p>
                ) : null}
              </Field>
              <Field label="Email address" htmlFor="user-email" required className="sm:col-span-2">
                <TextInput
                  id="user-email"
                  type="email"
                  value={userDrawer.user.email}
                  onChange={(event) =>
                    setUserDrawer({
                      ...userDrawer,
                      user: { ...userDrawer.user, email: event.target.value },
                    })
                  }
                  invalid={Boolean(userErrors.email)}
                />
                {userErrors.email ? (
                  <p className="mt-1 text-[9.5px] text-danger">{userErrors.email}</p>
                ) : null}
              </Field>
              <Field label="Employee ID">
                <TextInput
                  value={userDrawer.user.employeeId}
                  onChange={(event) =>
                    setUserDrawer({
                      ...userDrawer,
                      user: { ...userDrawer.user, employeeId: event.target.value },
                    })
                  }
                  placeholder="NW-0000"
                />
              </Field>
              <Field label="Department">
                <Select
                  value={userDrawer.user.department}
                  onChange={(value) =>
                    setUserDrawer({
                      ...userDrawer,
                      user: { ...userDrawer.user, department: value },
                    })
                  }
                  options={departments.map((item) => ({ value: item, label: item }))}
                  ariaLabel="Department"
                />
              </Field>
              <Field label="Designation" htmlFor="user-title" required>
                <TextInput
                  id="user-title"
                  value={userDrawer.user.designation}
                  onChange={(event) =>
                    setUserDrawer({
                      ...userDrawer,
                      user: { ...userDrawer.user, designation: event.target.value },
                    })
                  }
                  invalid={Boolean(userErrors.designation)}
                />
                {userErrors.designation ? (
                  <p className="mt-1 text-[9.5px] text-danger">{userErrors.designation}</p>
                ) : null}
              </Field>
              <Field label="Assigned role">
                <Select
                  value={userDrawer.user.roleId}
                  onChange={(value) =>
                    setUserDrawer({
                      ...userDrawer,
                      user: { ...userDrawer.user, roleId: value },
                    })
                  }
                  options={config.roles.map((role) => ({ value: role.id, label: role.name }))}
                  ariaLabel="Assigned role"
                  icon="shield-check"
                />
              </Field>
              <Field label="Authentication method">
                <Select
                  value={userDrawer.user.authMethod}
                  onChange={(value) =>
                    setUserDrawer({
                      ...userDrawer,
                      user: {
                        ...userDrawer.user,
                        authMethod: value as AdminUser["authMethod"],
                      },
                    })
                  }
                  options={authMethods}
                  ariaLabel="Authentication method"
                />
              </Field>
              <Field label="Account status">
                <Select
                  value={userDrawer.user.status}
                  onChange={(value) =>
                    setUserDrawer({
                      ...userDrawer,
                      user: {
                        ...userDrawer.user,
                        status: value as AdminUser["status"],
                      },
                    })
                  }
                  options={[
                    { value: "active", label: "Active" },
                    { value: "invited", label: "Invited" },
                    { value: "suspended", label: "Suspended" },
                  ]}
                  ariaLabel="Account status"
                />
              </Field>
              <Field label="Organisation">
                <TextInput
                  value={userDrawer.user.organisation}
                  onChange={(event) =>
                    setUserDrawer({
                      ...userDrawer,
                      user: { ...userDrawer.user, organisation: event.target.value },
                    })
                  }
                />
              </Field>
            </div>

            <div className="rounded-lg border border-line bg-elevated/30 p-2.5">
              <Toggle
                compact={false}
                checked={userDrawer.user.mfa !== "disabled"}
                onChange={(checked) =>
                  setUserDrawer({
                    ...userDrawer,
                    user: {
                      ...userDrawer.user,
                      mfa: checked ? "enforced" : "disabled",
                    },
                  })
                }
                label="Require multi-factor authentication"
                hint="Enforced at the identity provider for this account."
              />
            </div>

            <div>
              <p className="mb-1 text-[10px] font-medium uppercase tracking-[0.08em] text-subtle">
                Assigned groups
              </p>
              <div className="flex flex-wrap gap-1">
                {config.groups.map((group) => {
                  const assigned = userDrawer.user.groupIds.includes(group.id);
                  return (
                    <button
                      key={group.id}
                      type="button"
                      onClick={() =>
                        setUserDrawer({
                          ...userDrawer,
                          user: {
                            ...userDrawer.user,
                            groupIds: assigned
                              ? userDrawer.user.groupIds.filter((id) => id !== group.id)
                              : [...userDrawer.user.groupIds, group.id],
                          },
                        })
                      }
                      aria-pressed={assigned}
                      className={cn(
                        "rounded-md border px-1.5 py-1 text-[9.5px] transition-colors",
                        assigned
                          ? "border-brand bg-brand-soft text-brand"
                          : "border-line bg-elevated/50 text-muted hover:text-ink",
                      )}
                    >
                      {group.name}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </ConfigDrawer>
      ) : null}

      {roleDrawer ? (
        <ConfigDrawer
          open
          onClose={() => setRoleDrawer(null)}
          title={roleDrawer.role.system ? "Configure role" : "Create custom role"}
          subtitle={
            roleDrawer.role.system
              ? "System roles can be tuned but not deleted."
              : "Define the permission matrix and access scope for this role."
          }
          width={720}
          footer={
            <Button
              variant="primary"
              size="sm"
              onClick={() => saveRole(roleDrawer.role)}
              disabled={roleDrawer.role.name.trim().length < 2}
            >
              <Icon name="save" className="h-3.5 w-3.5" />
              Save role
            </Button>
          }
        >
          <div className="space-y-3">
            <div className="grid gap-2.5 sm:grid-cols-2">
              <Field label="Role name" required>
                <TextInput
                  value={roleDrawer.role.name}
                  onChange={(event) =>
                    setRoleDrawer({
                      ...roleDrawer,
                      role: { ...roleDrawer.role, name: event.target.value },
                    })
                  }
                  disabled={roleDrawer.role.system}
                />
              </Field>
              <Field label="Status">
                <Select
                  value={roleDrawer.role.status}
                  onChange={(value) =>
                    setRoleDrawer({
                      ...roleDrawer,
                      role: {
                        ...roleDrawer.role,
                        status: value as Role["status"],
                      },
                    })
                  }
                  options={[
                    { value: "active", label: "Active" },
                    { value: "inactive", label: "Inactive" },
                  ]}
                  ariaLabel="Role status"
                />
              </Field>
              <Field label="Description" className="sm:col-span-2">
                <TextInput
                  value={roleDrawer.role.description}
                  onChange={(event) =>
                    setRoleDrawer({
                      ...roleDrawer,
                      role: { ...roleDrawer.role, description: event.target.value },
                    })
                  }
                />
              </Field>
            </div>

            <div className="grid gap-2 sm:grid-cols-2">
              {[
                {
                  key: "approvalAuthority" as const,
                  label: "Approval authority",
                  hint: "Can approve G1–G4 gate decisions.",
                },
                {
                  key: "agentExecution" as const,
                  label: "Agent execution",
                  hint: "Can start workflow and agent runs.",
                },
                {
                  key: "deployment" as const,
                  label: "Deployment permission",
                  hint: "Can deploy to non-production environments.",
                },
                {
                  key: "administrative" as const,
                  label: "Administrative permission",
                  hint: "Can change platform configuration.",
                },
              ].map((item) => (
                <div
                  key={item.key}
                  className="rounded-lg border border-line bg-elevated/30 p-2.5"
                >
                  <Toggle
                    compact={false}
                    checked={roleDrawer.role[item.key]}
                    onChange={(checked) =>
                      setRoleDrawer({
                        ...roleDrawer,
                        role: { ...roleDrawer.role, [item.key]: checked },
                      })
                    }
                    label={item.label}
                    hint={item.hint}
                  />
                </div>
              ))}
            </div>

            <div>
              <p className="mb-1 text-[10px] font-medium uppercase tracking-[0.08em] text-subtle">
                Permission matrix
              </p>
              <div className="overflow-x-auto rounded-lg border border-line">
                <table className="w-full min-w-[640px] border-collapse">
                  <thead>
                    <tr className="border-b border-line bg-elevated/20">
                      <th className="px-2 py-1.5 text-left text-[9px] font-medium text-subtle">
                        Module
                      </th>
                      {permissionActions.map((action) => (
                        <th
                          key={action}
                          className="px-1 py-1.5 text-center text-[8.5px] font-medium capitalize text-subtle"
                        >
                          {action}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {permissionModules.map((module) => (
                      <tr key={module}>
                        <td className="px-2 py-1 text-[10px] text-ink">{module}</td>
                        {permissionActions.map((action) => {
                          const granted = (roleDrawer.role.permissions[module] ?? []).includes(
                            action,
                          );
                          return (
                            <td key={action} className="px-1 py-1 text-center">
                              <button
                                type="button"
                                onClick={() => togglePermission(roleDrawer.role, module, action)}
                                aria-pressed={granted}
                                aria-label={`${granted ? "Revoke" : "Grant"} ${action} on ${module}`}
                                className={cn(
                                  "mx-auto flex h-3.5 w-3.5 items-center justify-center rounded border",
                                  granted
                                    ? "border-success bg-success text-white"
                                    : "border-line-strong bg-surface",
                                )}
                              >
                                {granted ? (
                                  <Icon name="check" className="h-2 w-2" strokeWidth={3} />
                                ) : null}
                              </button>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </ConfigDrawer>
      ) : null}

      {groupDrawer ? (
        <ConfigDrawer
          open
          onClose={() => setGroupDrawer(null)}
          title="Configure group"
          subtitle={groupDrawer.description}
          footer={
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                update(
                  "groups",
                  (rows) =>
                    rows.map((row) => (row.id === groupDrawer.id ? groupDrawer : row)),
                  {
                    action: "Group updated",
                    resourceType: "Group",
                    resourceId: groupDrawer.name,
                    origin: "Admin · Groups",
                  },
                );
                setGroupDrawer(null);
              }}
            >
              <Icon name="save" className="h-3.5 w-3.5" />
              Save group
            </Button>
          }
        >
          <div className="space-y-3">
            <Field label="Group name">
              <TextInput
                value={groupDrawer.name}
                onChange={(event) =>
                  setGroupDrawer({ ...groupDrawer, name: event.target.value })
                }
              />
            </Field>
            <Field label="Description">
              <TextInput
                value={groupDrawer.description}
                onChange={(event) =>
                  setGroupDrawer({ ...groupDrawer, description: event.target.value })
                }
              />
            </Field>
            <Field label="Role">
              <Select
                value={groupDrawer.roleId}
                onChange={(value) => setGroupDrawer({ ...groupDrawer, roleId: value })}
                options={config.roles.map((role) => ({ value: role.id, label: role.name }))}
                ariaLabel="Group role"
              />
            </Field>
            <div>
              <p className="mb-1 text-[10px] font-medium uppercase tracking-[0.08em] text-subtle">
                Members
              </p>
              <div className="flex flex-wrap gap-1">
                {config.users.map((user) => {
                  const member = groupDrawer.memberIds.includes(user.id);
                  return (
                    <button
                      key={user.id}
                      type="button"
                      onClick={() =>
                        setGroupDrawer({
                          ...groupDrawer,
                          memberIds: member
                            ? groupDrawer.memberIds.filter((id) => id !== user.id)
                            : [...groupDrawer.memberIds, user.id],
                        })
                      }
                      aria-pressed={member}
                      className={cn(
                        "rounded-md border px-1.5 py-1 text-[9.5px] transition-colors",
                        member
                          ? "border-brand bg-brand-soft text-brand"
                          : "border-line bg-elevated/50 text-muted hover:text-ink",
                      )}
                    >
                      {user.firstName} {user.lastName}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </ConfigDrawer>
      ) : null}

      {policyDrawer ? (
        <ConfigDrawer
          open
          onClose={() => setPolicyDrawer(null)}
          title="Access policy"
          subtitle={policyDrawer.name}
          footer={
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                update(
                  "accessPolicies",
                  (rows) =>
                    rows.map((row) => (row.id === policyDrawer.id ? policyDrawer : row)),
                  {
                    action: "Access policy updated",
                    resourceType: "AccessPolicy",
                    resourceId: policyDrawer.name,
                    origin: "Admin · Access Policies",
                  },
                );
                setPolicyDrawer(null);
              }}
            >
              <Icon name="save" className="h-3.5 w-3.5" />
              Save policy
            </Button>
          }
        >
          <div className="space-y-3">
            <Field label="Policy name">
              <TextInput
                value={policyDrawer.name}
                onChange={(event) =>
                  setPolicyDrawer({ ...policyDrawer, name: event.target.value })
                }
              />
            </Field>
            <div className="grid gap-2.5 sm:grid-cols-2">
              <Field label="Session timeout (minutes)">
                <TextInput
                  type="number"
                  value={String(policyDrawer.sessionTimeoutMinutes)}
                  onChange={(event) =>
                    setPolicyDrawer({
                      ...policyDrawer,
                      sessionTimeoutMinutes: Number(event.target.value) || 0,
                    })
                  }
                />
              </Field>
              <Field label="Maximum concurrent sessions">
                <TextInput
                  type="number"
                  value={String(policyDrawer.maxConcurrentSessions)}
                  onChange={(event) =>
                    setPolicyDrawer({
                      ...policyDrawer,
                      maxConcurrentSessions: Number(event.target.value) || 0,
                    })
                  }
                />
              </Field>
              <Field label="Lockout threshold (attempts)">
                <TextInput
                  type="number"
                  value={String(policyDrawer.lockoutThreshold)}
                  onChange={(event) =>
                    setPolicyDrawer({
                      ...policyDrawer,
                      lockoutThreshold: Number(event.target.value) || 0,
                    })
                  }
                />
              </Field>
              <Field label="Password minimum length">
                <TextInput
                  type="number"
                  value={String(policyDrawer.passwordMinLength)}
                  onChange={(event) =>
                    setPolicyDrawer({
                      ...policyDrawer,
                      passwordMinLength: Number(event.target.value) || 0,
                    })
                  }
                />
              </Field>
            </div>
            <Field label="IP allowlist (comma separated, CIDR)">
              <TextInput
                value={policyDrawer.ipAllowlist.join(", ")}
                onChange={(event) =>
                  setPolicyDrawer({
                    ...policyDrawer,
                    ipAllowlist: event.target.value
                      .split(",")
                      .map((item) => item.trim())
                      .filter(Boolean),
                  })
                }
              />
            </Field>
            <div className="rounded-lg border border-line bg-elevated/30 p-2.5">
              <Toggle
                compact={false}
                checked={policyDrawer.mfaRequired}
                onChange={(checked) => setPolicyDrawer({ ...policyDrawer, mfaRequired: checked })}
                label="Require MFA"
                hint="Applies to every role assigned to this policy."
              />
            </div>
            <div>
              <p className="mb-1 text-[10px] font-medium uppercase tracking-[0.08em] text-subtle">
                Assigned roles
              </p>
              <div className="flex flex-wrap gap-1">
                {config.roles.map((role) => {
                  const assigned = policyDrawer.roleIds.includes(role.id);
                  return (
                    <button
                      key={role.id}
                      type="button"
                      onClick={() =>
                        setPolicyDrawer({
                          ...policyDrawer,
                          roleIds: assigned
                            ? policyDrawer.roleIds.filter((id) => id !== role.id)
                            : [...policyDrawer.roleIds, role.id],
                        })
                      }
                      aria-pressed={assigned}
                      className={cn(
                        "rounded-md border px-1.5 py-1 text-[9.5px] transition-colors",
                        assigned
                          ? "border-brand bg-brand-soft text-brand"
                          : "border-line bg-elevated/50 text-muted hover:text-ink",
                      )}
                    >
                      {role.name}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </ConfigDrawer>
      ) : null}

      <ConfigDrawer
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        title="Invite user"
        subtitle="An invitation email is generated; no password is stored."
        width={460}
        footer={
          <Button
            variant="primary"
            size="sm"
            disabled={!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(inviteEmail)}
            onClick={() => {
              update(
                "invitations",
                (rows) => [
                  {
                    id: `INV-${Math.floor(Math.random() * 900 + 300)}`,
                    email: inviteEmail,
                    roleId: inviteRole,
                    invitedBy: currentActor.name,
                    sentAt: new Date().toISOString().slice(0, 10),
                    expiresAt: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
                    status: "pending",
                  },
                  ...rows,
                ],
                {
                  action: "User invited",
                  resourceType: "Invitation",
                  resourceId: inviteEmail,
                  origin: "Admin · Invitations",
                },
              );
              setInviteOpen(false);
              setInviteEmail("");
            }}
          >
            <Icon name="mail" className="h-3.5 w-3.5" />
            Send invitation
          </Button>
        }
      >
        <div className="space-y-3">
          <Field label="Email address" required>
            <TextInput
              type="email"
              value={inviteEmail}
              onChange={(event) => setInviteEmail(event.target.value)}
              placeholder="name@northwind.io"
            />
          </Field>
          <Field label="Role">
            <Select
              value={inviteRole}
              onChange={setInviteRole}
              options={config.roles.map((role) => ({ value: role.id, label: role.name }))}
              ariaLabel="Invitation role"
            />
          </Field>
          <p className="text-[9.5px] text-subtle">
            The invitation expires after 7 days. Accepting it requires the policy MFA for the
            assigned role.
          </p>
        </div>
      </ConfigDrawer>

      <ConfirmDialog
        open={Boolean(confirm)}
        onClose={() => setConfirm(null)}
        onConfirm={() => {
          confirm?.action();
          setConfirm(null);
        }}
        title={confirm?.title ?? "Confirm"}
        detail={confirm?.detail ?? ""}
        confirmLabel={confirm?.label}
        danger
      />
    </div>
  );
}
