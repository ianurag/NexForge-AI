<div align="center">

# NexForge AI

### The Autonomous Software Factory

**Turn a business requirements document into tested, deployed software — through governed multi-agent orchestration.**

<br />

[![Next.js](https://img.shields.io/badge/Next.js-15.1-000000?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-087ea4?style=for-the-badge&logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178c6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-06b6d4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)

[![Status](https://img.shields.io/badge/status-increment%201-34d399?style=flat-square)](#roadmap)
[![Auth](https://img.shields.io/badge/auth-demo%20adapter-fbbf24?style=flat-square)](#authentication--sessions)
[![Theme](https://img.shields.io/badge/theme-dark%20%2B%20light-a78bfa?style=flat-square)](#design-system)
![A11y](https://img.shields.io/badge/WCAG-2.2%20AA-3d7bff?style=flat-square)

</div>

---

<div align="center">

![NexForge AI Command Center](docs/screenshots/dashboard.png)

<sub>The Command Center — delivery health, live pipeline, agent activity and gate readiness in one view.</sub>

</div>

---

## Table of contents

- [Why NexForge](#why-nexforge)
- [Product surfaces](#product-surfaces)
- [Screens](#screens)
- [Getting started](#getting-started)
- [Demo credentials](#demo-credentials)
- [Architecture](#architecture)
- [Authentication & sessions](#authentication--sessions)
- [Design system](#design-system)
- [Project structure](#project-structure)
- [Data & state model](#data--state-model)
- [Scripts](#scripts)
- [Testing & verification](#testing--verification)
- [Security posture](#security-posture)
- [Roadmap](#roadmap)

---

## Why NexForge

Most "AI coding" tools stop at generating a file. NexForge models the **whole SDLC** — intake, requirements, architecture, build, quality, security, release, operations — as a governed pipeline with human gates, immutable artifacts and an audit trail.

The interface is built around three ideas:

| Principle | What it looks like |
| :-- | :-- |
| **Everything is a gate** | G1–G4 approval packets freeze the baseline. Nothing promotes without evidence. |
| **Everything is configurable** | Agents, tools, models, guardrails, environments and SDLC stages are administered from one control plane — not hardcoded. |
| **Everything is evidence** | Every requirement traces to a test; every release pins an artifact digest; every admin change is audited. |

---

## Product surfaces

| Surface | Route | What it does |
| :-- | :-- | :-- |
| **Marketing site** | `/` | Public one-page site: hero, platform capabilities, how it works, pricing, demo CTA. Light + dark themes. No auth required |
| **Sign in** | `/login` | Branded enterprise login with validation, password reveal and demo credentials |
| **Command Center** | `/dashboard` | Platform KPIs, BRD→deployment pipeline, agent timeline, projects, approvals, cost, coverage, security |
| **Projects** | `/projects` | Delivery portfolio with status, progress and ownership |
| **Create project** | `/projects/new` | 5-step wizard: details → BRD → technology → deployment → review |
| **Workflows** | `/runs` | 18-workflow library, templates, executions, versions, analytics, settings |
| **Agents** | `/agents` | Supervisor and specialist agent registry |
| **Agent templates** | `/agents/templates` | 20 SDLC blueprints + blank template, filtered and grouped |
| **Register agent** | `/agents/register` | 5-step wizard; accepts `?template=` to pre-fill |
| **Approvals** | `/approvals` | Gate decision queue with SLA and priority |
| **Project workspace** | `/p/:id/overview` | Context bar, gated stage tabs, project summary |
| **Requirements** | `/p/:id/requirements` | 61 requirements, artifacts, filters, bulk actions, traceability insights |
| **Builds** | `/builds` | Run-build panel, live queue, pipeline stages, artifacts, configuration |
| **Deployments** | `/deployments` | Environment health, release control plane, activity, approvals, rollback |
| **Reports** | `/reports` | Delivery, requirements, quality, cost, agents and release evidence |
| **Admin** | `/admin` | Eight-tab control plane over a central configuration store |
| **Profile** | `/profile` | Identity, account, preferences, security & sessions |
| **Command palette** | `⌘K` / `Ctrl K` | Navigate anywhere, run actions |
| **Theme** | header toggle | Dark “Control Room” (default) + light “Blueprint” |

---

## Screens

<table>
<tr>
<td width="50%">

**Sign in**

![Sign in](docs/screenshots/login.png)

</td>
<td width="50%">

**Account menu**

![Account menu](docs/screenshots/account-menu.png)

</td>
</tr>
<tr>
<td>

**Builds**

![Builds](docs/screenshots/builds.png)

</td>
<td>

**Admin control plane**

![Admin](docs/screenshots/admin.png)

</td>
</tr>
<tr>
<td>

**Requirements workspace**

![Requirements](docs/screenshots/requirements.png)

</td>
<td>

**Register an agent**

![Register agent](docs/screenshots/register-agent.png)

</td>
</tr>
</table>

---

## Public site vs. application

The repository ships two surfaces from one server:

| Surface | Path | Auth | Source |
| :-- | :-- | :-- | :-- |
| Marketing site | `/` | Public | `site/` — plain HTML, CSS and JS. No framework, no build step |
| Application | `/dashboard`, `/admin`, `/builds`, … | Required | `apps/web/src` — Next.js |

`/` and `/site/*` are treated exactly like `/login` in the middleware: reachable without a session. Everything else redirects to `/login?next=…`.

**Shared theme.** The site and the application read and write the same `nf-theme` key in `localStorage`. Dark is the default; switching on either surface carries the choice across the dashboard, admin and sign-in screens, and other open tabs follow via the `storage` event.

**Two entry points.** The header's **Sign In** opens a clean `/login`. **Try Demo** links to `/login?demo=1&next=/dashboard`, which pre-fills `admin@admin.com` / `admin` so the visitor can sign in immediately — the form is never submitted automatically.

**Editing the site.** Change files in `site/` — that is the single source of truth:

```
site/
├── index.html    one-page structure
├── site.css      design tokens + light/dark themes
└── site.js       mobile nav, theme toggle, step carousel, billing switch
```

`scripts/sync-site.mjs` copies `site/` into `apps/web/public/site` before `dev` and `build`, and Next rewrites `/` to that static page. The generated copy is git-ignored.

```bash
npm run sync:site   # re-copy without restarting
```

## Getting started

**Requirements:** Node.js 20+ and npm 10+.

```bash
# 1 · install workspace dependencies
npm install

# 2 · start the development server
npm run dev
```

Open **[http://localhost:3000](http://localhost:3000)** — you will land on the sign-in screen.

```bash
# production build
npm run build && npm start
```

> The repository is an npm workspace: the root scripts delegate to `apps/web`.

<details>
<summary><b>Environment variables</b> (all optional in demo mode)</summary>

<br />

| Variable | Purpose | Default |
| :-- | :-- | :-- |
| `AUTH_SESSION_SECRET` | HMAC key used to sign the demo session cookie | build-local demo secret |
| `NODE_ENV` | Enables `Secure` cookie flag in production | `development` |

Never commit a real `AUTH_SESSION_SECRET`. Generate one with `openssl rand -base64 48`.

</details>

---

## Demo credentials

<div align="center">

| | |
| :-- | :-- |
| **Email** | `admin@admin.com` |
| **Password** | `admin` |
| **Name** | Anurag Chatterjee |
| **Role** | Super Administrator |

</div>

> ⚠️ **Demo only.** These credentials exist to exercise the UI. They are documented here because this is a demonstration build and are disabled by a single flag (`Demo login enabled` in Admin → Security & Authentication). Remove the demo adapter before any real deployment.

---

## Architecture

```
                    ┌──────────────────────────────────────┐
                    │            App Shell                 │
                    │  sidebar · top bar · palette · theme │
                    └──────────────────┬───────────────────┘
                                       │
        ┌──────────────────────────────┼──────────────────────────────┐
        │                              │                              │
   ┌────▼─────┐               ┌────────▼────────┐            ┌────────▼────────┐
   │  Domain  │               │    Admin        │            │      Auth       │
   │ surfaces │◄──config──────┤ configuration   ├──policy───►│  session policy │
   │ projects │               │     store       │            │  guards + RBAC  │
   │ builds   │               └────────┬────────┘            └────────┬────────┘
   │ reports  │                        │                              │
   └──────────┘                        │                              │
                              ┌────────▼────────┐            ┌────────▼────────┐
                              │   localStorage  │            │  HttpOnly cookie │
                              │ (non-sensitive) │            │   HMAC-signed    │
                              └─────────────────┘            └─────────────────┘
```

**Key decisions**

| Decision | Rationale |
| :-- | :-- |
| **Server Components for layout, client components for interaction** | Pages render instantly; only interactive surfaces ship JS. |
| **One configuration store** | Admin is the single writer. Domain screens read it, so disabling a module hides *and* blocks it. |
| **Hand-built SVG charts** | No chart dependency; charts inherit theme tokens and resize with the layout. |
| **Fixture-driven with real mutations** | Every create/edit/delete actually mutates state so flows can be exercised end to end. |
| **`AuthService` interface** | Swap the demo adapter for REST/OAuth/OIDC/SAML without touching a single component. |

<details>
<summary><b>Route map</b></summary>

<br />

```
app/
├── login/                     public
├── logout/                    public
├── api/
│   ├── auth/{login,session,logout,renew}
│   └── admin/security
└── (shell)/                   protected group
    ├── page.tsx               /
    ├── projects/              list + new
    ├── runs/                  workflows
    ├── agents/                registry, templates, register
    ├── approvals/
    ├── builds/
    ├── deployments/
    ├── reports/
    ├── profile/
    ├── admin/
    └── p/[id]/[stage]/        project workspace
```

</details>

---

## Authentication & sessions

Authentication is **demo-mode by default and explicitly separated from real security.**

```mermaid
sequenceDiagram
    participant U as User
    participant L as /login
    participant M as middleware
    participant A as /api/auth
    participant S as Session

    U->>M: GET /builds (no cookie)
    M-->>U: 307 /login?next=/builds
    U->>L: credentials
    L->>A: POST /api/auth/login
    A->>A: validate + lockout check
    A-->>L: HttpOnly HMAC cookie
    L->>S: GET /api/auth/session
    S-->>L: session {user, expiresAt}
    L-->>U: redirect to /builds
    Note over M,S: every protected request revalidated
```

| Concern | Implementation |
| :-- | :-- |
| **Service contract** | `lib/auth/service.ts` — `login`, `logout`, `session`, `renew`, `securitySettings` |
| **Demo adapter** | `POST /api/auth/login` — HMAC-signed, `HttpOnly`, `SameSite=Lax` cookie |
| **Protection** | `middleware.ts` blocks protected HTML server-side (no auth flash); APIs return `401` JSON |
| **Client guards** | `RequireAuth`, `RequireRole`, `safeRedirectTarget()` (open-redirect safe) |
| **Session policy** | Owned by Admin → Platform Settings → **Security & Authentication** |
| **Expiry UX** | Live countdown banner + "Stay signed in" renewal inside the warning window |
| **Multi-tab** | `BroadcastChannel` + `storage` keep sign-in/out in sync |
| **Logout** | `/logout` revokes, clears caches, broadcasts, redirects with a notice |

**Configurable policy** (server-validated, persisted):

- session inactivity timeout · maximum session duration · expiry warning window
- failed-login limit · account lockout · password policy · MFA · SSO
- demo login toggle · remember-me · concurrent sessions · automatic logout

> 🔒 **Not production security.** Replace the demo adapter with your identity provider, store sessions server-side (Redis/DB), and enforce RBAC plus tenant isolation in every endpoint.

---

## Design system

Tokens live in `apps/web/src/app/globals.css` and are mapped into Tailwind in `apps/web/tailwind.config.ts`.

```css
/* Colours are declared twice — hex for SVG, RGB channels for opacity support */
--nf-brand: #3d7bff;
--nf-brand-rgb: 61 123 255;      /* → bg-brand/20 works in both themes */

/* Dark "Control Room" (default)  ·  Light "Blueprint" */
```

**Rules that keep the UI coherent**

- Semantic colours (`success` / `warn` / `danger`) are reserved for gates, risk and severity — never decoration.
- `--nf-*-soft` tokens are literal `rgba()` values and must **not** take an opacity modifier.
- Numbers use tabular figures (`.tnum`); IDs, digests and durations use the mono stack.
- Focus rings are tokenised — `:focus-visible` never disappears in either theme.

<details>
<summary><b>Token reference</b></summary>

<br />

| Group | Tokens |
| :-- | :-- |
| Surfaces | `base` · `surface` · `elevated` · `overlay` |
| Lines | `line` · `line-strong` |
| Text | `ink` · `muted` · `subtle` |
| Brand | `brand` · `brand-strong` · `brand-soft` · `accent` |
| Semantic | `success` · `warn` · `danger` · `info` (+ `-soft`) |
| Charts | `chart-1` … `chart-5` |

</details>

<details>
<summary><b>UI primitives</b></summary>

<br />

`Card` · `PanelHeader` · `Badge` · `StatusPill` · `PriorityChip` · `Button` ·
`Progress` · `Sparkline` · `AreaChart` · `Donut` · `Dialog` · `Drawer` ·
`Toast` · `Select` · `Toggle` · `Chip` · `ManagementTable` · `Icon` (Lucide)

</details>

---

## Project structure

```
.
├── apps/
│   └── web/
│       ├── public/profile/            avatar assets (initials fallback)
│       └── src/
│           ├── app/                   routes, layouts, API handlers
│           ├── components/
│           │   ├── shell/             app shell, sidebar, top bar, palette
│           │   ├── auth/              login, user menu, expiry banner
│           │   ├── dashboard/         command center panels
│           │   ├── projects/          portfolio + create wizard
│           │   ├── requirements/      three-column requirements workspace
│           │   ├── workflows/         workflow dashboard
│           │   ├── agents/            registry, templates, register wizard
│           │   ├── builds/            build pipeline
│           │   ├── deployments/       release control
│           │   ├── reports/           reporting workspace
│           │   ├── admin/             control plane + config store
│           │   └── ui/                design-system primitives
│           ├── lib/
│           │   ├── auth/              service, context, guards, session
│           │   └── data.ts            platform fixtures
│           └── middleware.ts          route protection
├── docs/
│   ├── screenshots/                   images used in this README
│   └── ADMIN_IMPLEMENTATION_TODO.md
└── ADMIN_IMPLEMENTATION_TODO.md       implementation tracker
```

---

## Data & state model

The app is **fixture-driven but fully interactive**. There is no backend yet; every surface owns its state and mutations are real.

| Domain | Source of truth | Persistence |
| :-- | :-- | :-- |
| Platform | `lib/data.ts` | in-memory fixtures |
| Requirements | `components/requirements/data.ts` | 61 seeded requirements |
| Workflows | `components/workflows/data.ts` | 18 workflows, executions, templates |
| Builds / Deployments / Reports | per-feature `data.ts` | derived totals stay consistent |
| Admin | `components/admin/config/store.tsx` | non-sensitive config in `localStorage` |
| Auth | signed cookie | server-side policy file |

**Consistency rule:** derived numbers (KPI strips, chart totals, tab counts) are computed from the same array that renders the list — so a bulk edit can never leave the summary stale.

---

## Scripts

| Command | Description |
| :-- | :-- |
| `npm run dev` | Start Next.js in development on port 3000 |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npx tsc --noEmit` | Type-check the whole workspace |

---

## Testing & verification

The build was verified with scripted browser runs (Microsoft Edge + Puppeteer) rather than manual clicking.

| Area | Checks |
| :-- | :-- |
| **Types** | `npx tsc --noEmit` clean |
| **Console** | Zero page/console errors across all routes |
| **Routes** | 15 routes render; unauthenticated access redirects to `/login?next=…` |
| **Auth flows** | invalid credentials, Enter-submit, password toggle, refresh persistence, logout, back-button |
| **Session** | expiry banner countdown, renewal, cross-tab logout, 401 handling |
| **Admin policy** | 20-minute timeout produced 20-minute sessions; lockout → `429` on the 5th attempt |
| **Responsive** | 1512 / 1366 / 1280 / 1024 / 768 / 414 px, no horizontal overflow |
| **Themes** | Dark + light across every surface |
| **A11y** | one `h1` per page, no unnamed buttons, no unlabelled inputs, no duplicate IDs |

---

## Security posture

| ✅ Implemented | ⚠️ Required before production |
| :-- | :-- |
| HttpOnly, SameSite cookie sessions | Identity-provider authentication (OIDC/SAML) |
| HMAC-signed session payload | Server-side session store with revocation |
| Server-side route protection | RBAC + tenant isolation enforced in every endpoint |
| Open-redirect protection | Rate limiting at the edge |
| Login lockout with configurable limits | Real credential vault (never in the repo) |
| Secrets redacted in audit views | Immutable, retention-managed audit pipeline |
| No passwords or tokens in `localStorage` | CSRF tokens for state-changing endpoints |

> NexForge is a **demonstration build**. Frontend validation is not a security boundary.

---

## Roadmap

- [x] **Increment 1** — Command Center, app shell, full routing skeleton
- [x] **Increment 1.1** — Requirements workspace, agent registry & templates, builds, deployments, reports
- [x] **Increment 1.2** — Admin control plane, central configuration, authentication & sessions
- [ ] **Increment 2** — FastAPI control plane (`/api/v1/*`), SSE at `/api/v1/events`, generated TS client
- [ ] **Increment 3** — Guard artifacts, release authorisation, live execution streaming
- [ ] **Increment 4** — Enterprise identity (SSO/OIDC), RBAC enforcement, multi-tenant isolation

---

<div align="center">

**Built with** Next.js · React · TypeScript · Tailwind CSS

<sub>© 2026 Anurag's Labs · NexForge AI</sub>

</div>
