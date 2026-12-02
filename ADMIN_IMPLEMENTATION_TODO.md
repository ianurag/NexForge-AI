# Admin Module — Implementation TODO

Status legend: `[x]` done · `[~]` partial (UI + mock service, no backend) · `[ ]` pending

## 1. Discovery

- [x] Reviewed the existing shell (`AppShell`, `TopBar`, `Sidebar`, `nav.ts`, theme toggle).
- [x] Reviewed design tokens (`globals.css`, `tailwind.config.ts`) and UI primitives (`Card`, `PanelHeader`, `Badge`, `Button`, `Icon`, `Progress`, `Sparkline`, `Dialog`, `Toast`).
- [x] Reviewed reusable wizard primitives (`projects/wizard/fields.tsx`: `Field`, `TextInput`, `TextArea`, `Select`, `Toggle`, `Chip`, `InfoDot`).
- [x] Reviewed existing domain surfaces to avoid duplicate configuration: `/agents`, `/agents/register`, `/agents/templates`, `/runs`, `/builds`, `/deployments`, `/reports`, `/p/[id]/requirements`.
- [x] Extracted the Admin Control Architecture PDF: Admin tabs → **Central Configuration Service** (database, versioning, validation, policy engine, APIs) → every application module.

## 2. Architecture decisions

- [x] Single source of truth: `components/admin/config/*` holds typed models, seed data and the `AdminConfigProvider`.
- [x] Provider exposes `config`, `update`, `appendAudit`, `versions`, `publish`, `reset` and persists **non-sensitive** demo state to `localStorage` (`nf-admin-config-v1`).
- [x] Credentials are stored as **references only** (`secretRef`, `credentialRef`). No secret values exist in fixtures, state, DOM or logs.
- [x] Configuration hierarchy: Organisation → Environment → Project → Workflow → Agent → Execution. Inherited values are marked `inherited` and mandatory policies are marked `locked`.
- [x] Agent registry and templates **reuse** `components/agents/template-data.ts` (20 SDLC blueprints) and the existing 5-step registration wizard at `/agents/register`.
- [x] Navigation is derived from the central module registry so enabling/disabling or reordering modules is a configuration operation.
- [x] Audit records are append-only from the UI; there is no delete surface.

## 3. Build order

- [x] Typed configuration models (`config/types.ts`).
- [x] Realistic seed data (`config/seed.ts`).
- [x] Central config store + versioning + audit (`config/store.tsx`).
- [x] Reusable admin primitives: KPI card, status pills, section card, sub-tab bar, empty state.
- [x] Reusable management table (search, sort, filter, pagination, row actions).
- [x] Reusable drawer form shell with validation + unsaved-change guard.
- [x] Admin layout with eight tabs (`admin-view.tsx`).
- [x] **TODO 01 Overview** — 8 KPI cards, 6 management cards, system health, governance & usage, recent activity.
- [x] **TODO 02 Users & Access** — Users / Roles / Permissions / Groups / Invitations / Access Policies, with create-edit drawers, role matrix editor, activate/deactivate, reset password, revoke sessions, export.
- [x] **TODO 03 Agent & Tool Registry** — Agents / Templates / Providers & Models / Tools / MCP Servers / Knowledge Sources.
- [x] **TODO 04 Guardrails & Policies** — Registry / Execution / Approval / Quality Gates / Data Protection / Violations.
- [x] **TODO 05 Integrations** — catalogue by category, connections, credentials, test/sync/rotate/disconnect.
- [x] **TODO 06 Environments** — environments / deployment templates / build runners / variables / domains / infrastructure.
- [x] **TODO 07 Audit & Logs** — audit trail / agent executions / API / security / integration / deployment logs with global filters, redacted JSON, exports.
- [x] **TODO 08 Platform Settings** — General / Branding / Navigation / SDLC / AI & Execution / Notifications / Billing / Storage / Maintenance.
- [x] **TODO 09 Central configuration** — inheritance, locked mandatory policies, version history with diff + rollback.
- [x] **TODO 10 Technical** — responsive, dark + light, loading/empty states, field validation, unsaved-change warnings, toasts.

## 4. Verification

- [x] `npx tsc --noEmit` clean.
- [x] Zero console/page errors across all eight tabs and every sub-tab.
- [x] Dark + light themes at 1512 / 1366 / 1280 / 1024 / 768 / 414 px with no horizontal page overflow on any tab.
- [x] All create / edit / delete / toggle operations exercised: user create (+ validation), permission matrix toggle (100 → 99 grants), agent pause with confirm + row update, settings dirty-state + publish, audit redaction.
- [x] Existing routes still return 200 (`/`, `/projects`, `/runs`, `/agents`, `/agents/templates`, `/agents/register`, `/approvals`, `/builds`, `/deployments`, `/reports`, `/p/...`, `/projects/new`, `/login`).
- [x] Navigation is genuinely configuration-driven: disabling Reports removes it from the sidebar, persists across navigation, and blocks direct URL access via `ModuleGuard`.
- [x] Mobile management tables render as stacked cards (no clipped columns).
- [x] Accessibility: one `h1` per tab, no unnamed buttons, no unlabelled inputs, no duplicate IDs.
- [x] README updated.

## 5. Known gaps (backend not available)

- [~] RBAC is **enforced in the UI and in the mock service guard**, not by a server. The service layer (`config/store.tsx`) rejects writes the current demo actor cannot perform, so components cannot bypass it — but a real deployment must re-enforce this server-side.
- [~] Guardrail, quality-gate and approval enforcement is **simulated**: the registry drives UI badges and blocks, but no runtime policy engine executes rules.
- [~] Provider connection tests, integration `Test connection` and credential rotation are simulated and explicitly labelled as such in the UI (no live network calls, no success claims for external systems).
- [~] Configuration version history is stored locally and covers admin-side changes only.
- [ ] Server-side tenant isolation, credential vault and real audit retention.
