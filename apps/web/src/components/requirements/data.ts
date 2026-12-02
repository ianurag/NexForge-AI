export type RequirementType =
  | "Functional"
  | "Non-Functional"
  | "Constraint"
  | "Business";

export type RequirementStatus =
  | "Approved"
  | "In Review"
  | "Open"
  | "With Conflicts";

export type RequirementPriority = "High" | "Medium" | "Low";

export type Requirement = {
  id: string;
  title: string;
  type: RequirementType;
  priority: RequirementPriority;
  status: RequirementStatus;
  assignee: string;
  source: string;
  acceptance: string;
};

export type ArtifactKind = "pdf" | "md" | "xlsx" | "docx";

export type RequirementArtifact = {
  id: string;
  name: string;
  kind: ArtifactKind;
  meta: string;
  sizeMb: number;
  updated: string;
  content: string;
};

export const assignees = [
  { initials: "AR", name: "A. Rao" },
  { initials: "SK", name: "S. Kapoor" },
  { initials: "MJ", name: "M. Jain" },
  { initials: "DP", name: "D. Patel" },
  { initials: "LT", name: "L. Thomas" },
] as const;

export const initialArtifacts: RequirementArtifact[] = [
  {
    id: "art-brd",
    name: "BRD – Customer Portal Revamp.pdf",
    kind: "pdf",
    meta: "PDF · 12.4 MB",
    sizeMb: 12.4,
    updated: "2h ago",
    content:
      "Northwind Labs — Customer Portal Revamp\nBusiness Requirements Document v2.1\n\nScope: authentication, account management, checkout, order tracking, support and compliance.",
  },
  {
    id: "art-srs",
    name: "SRS (Draft).md",
    kind: "md",
    meta: "Markdown · 268 KB",
    sizeMb: 0.26,
    updated: "Yesterday",
    content:
      "# Software Requirements Specification (Draft)\n\nDerived from BRD v2.1. Contains 61 requirement statements across functional, non-functional and constraint categories.",
  },
  {
    id: "art-req",
    name: "Requirements (v2.0).xlsx",
    kind: "xlsx",
    meta: "Spreadsheet · 1.3 MB",
    sizeMb: 1.3,
    updated: "Yesterday",
    content: "REQ ID,Title,Type,Priority,Status,Assignee,Source\nREQ-001,Secure customer authentication with MFA,Functional,High,Approved,AR,BRD §4.2",
  },
  {
    id: "art-log",
    name: "Clarification Log.md",
    kind: "md",
    meta: "Markdown · 96 KB",
    sizeMb: 0.09,
    updated: "2 days ago",
    content:
      "# Clarification Log\n\n- CL-012: Confirm retention period for deleted customer records.\n- CL-014: Payment provider timeout behaviour.\n- CL-018: Localisation scope for launch.",
  },
  {
    id: "art-rtm",
    name: "Traceability Matrix.xlsx",
    kind: "xlsx",
    meta: "Spreadsheet · 842 KB",
    sizeMb: 0.84,
    updated: "3 days ago",
    content:
      "Requirement,Architecture,Build,Test,Status\nREQ-001,ADR-004,PR-1182,TC-204,Verified\nREQ-002,ADR-006,PR-1190,TC-218,Verified",
  },
];

type Row = [
  title: string,
  type: RequirementType,
  priority: RequirementPriority,
];

const rows: Row[] = [
  ["Secure customer authentication with MFA", "Functional", "High"],
  ["Self-service password reset via email link", "Functional", "Medium"],
  ["Account dashboard shows real-time order status", "Functional", "High"],
  ["System shall support 10,000 concurrent sessions", "Non-Functional", "High"],
  ["Session timeout after 15 minutes of inactivity", "Constraint", "Medium"],
  ["GDPR-compliant data export within 24 hours", "Non-Functional", "High"],
  ["Customer profile editing with field validation", "Functional", "Medium"],
  ["Order history searchable by date and status", "Functional", "Medium"],
  ["Invoice PDF download from billing page", "Functional", "Low"],
  ["Role-based access for support agents", "Functional", "High"],
  ["Audit trail for all profile changes", "Business", "High"],
  ["Payment retry with idempotency keys", "Functional", "High"],
  ["Email notifications for order dispatch", "Functional", "Medium"],
  ["SMS fallback for critical alerts", "Functional", "Low"],
  ["Multi-currency price display", "Functional", "Medium"],
  ["Currency conversion via daily ECB rates", "Non-Functional", "Medium"],
  ["Page load under 1.5s on 4G", "Non-Functional", "High"],
  ["99.95% availability target", "Non-Functional", "High"],
  ["Automated failover across two regions", "Non-Functional", "High"],
  ["PII encrypted at rest with AES-256", "Constraint", "High"],
  ["No customer data stored outside the EU", "Non-Functional", "High"],
  ["WCAG 2.2 AA compliance", "Constraint", "High"],
  ["Keyboard-only navigation for checkout", "Functional", "High"],
  ["Screen reader labels on all form fields", "Functional", "Medium"],
  ["Localized UI for EN, DE and FR", "Functional", "Medium"],
  ["Right-to-left layout support", "Functional", "Low"],
  ["Guest checkout with optional account creation", "Functional", "High"],
  ["Saved payment methods with tokenization", "Functional", "High"],
  ["Address autocomplete via provider API", "Functional", "Low"],
  ["Cart persists across devices", "Functional", "Medium"],
  ["Promo code validation at checkout", "Functional", "Medium"],
  ["Maximum five promo codes per order", "Constraint", "Low"],
  ["Inventory reservation for 20 minutes", "Functional", "High"],
  ["Real-time stock availability badge", "Functional", "Medium"],
  ["Backorder notification subscription", "Functional", "Low"],
  ["Order cancellation within 30 minutes", "Functional", "Medium"],
  ["Refund initiation from admin console", "Functional", "High"],
  ["Refund settlement within 5 business days", "Business", "Medium"],
  ["Support ticket creation from order page", "Functional", "Medium"],
  ["Ticket status sync with Zendesk", "Functional", "Medium"],
  ["Customer satisfaction survey after resolution", "Functional", "Low"],
  ["Unified search across orders and help articles", "Functional", "High"],
  ["Search results ranked by relevance", "Non-Functional", "Medium"],
  ["Zero-result suggestions using synonyms", "Functional", "Low"],
  ["Analytics events for funnel drop-off", "Functional", "Medium"],
  ["Consent banner with granular opt-ins", "Non-Functional", "High"],
  ["Cookie retention capped at 12 months", "Non-Functional", "Medium"],
  ["Data deletion request workflow", "Functional", "High"],
  ["Data deletion completed within 30 days", "Constraint", "High"],
  ["Admin console for customer impersonation", "Functional", "High"],
  ["Impersonation sessions fully audited", "Business", "High"],
  ["API rate limit of 100 req/min per key", "Constraint", "Medium"],
  ["OpenAPI 3.1 contract published", "Functional", "Medium"],
  ["Webhook retries with exponential backoff", "Functional", "Medium"],
  ["Webhook signature verification", "Non-Functional", "High"],
  ["API versioning with 12-month deprecation window", "Business", "Medium"],
  ["Bulk order export as CSV", "Business", "Low"],
  ["Report scheduling with timezone support", "Functional", "Medium"],
  ["Dark mode across customer portal", "Functional", "Low"],
  ["Browser support for last two major versions", "Non-Functional", "Medium"],
  ["Error pages with recovery actions", "Functional", "Low"],
];

const reviewIds = new Set([3, 12, 19, 39, 50]);
const openIds = new Set([6, 22, 34]);
const conflictIds = new Set([31]);

const sourceAnchors = [
  "BRD §3.1 · p. 14",
  "BRD §4.2 · p. 18",
  "BRD §4.4 · p. 22",
  "BRD §5.1 · p. 27",
  "BRD §5.3 · p. 31",
  "BRD §6.2 · p. 38",
  "SRS §2.1 · p. 6",
  "SRS §3.4 · p. 11",
];

export const initialRequirements: Requirement[] = rows.map(
  ([title, type, priority], index) => {
    const number = index + 1;
    const status: RequirementStatus = reviewIds.has(number)
      ? "In Review"
      : openIds.has(number)
        ? "Open"
        : conflictIds.has(number)
          ? "With Conflicts"
          : "Approved";

    return {
      id: `REQ-${String(number).padStart(3, "0")}`,
      title,
      type,
      priority,
      status,
      assignee: assignees[index % assignees.length].initials,
      source: sourceAnchors[index % sourceAnchors.length],
      acceptance: `All scenarios for “${title}” pass in the G1 acceptance suite with evidence attached to the baseline.`,
    };
  },
);

export const requirementTotals = {
  total: initialRequirements.length,
  functional: initialRequirements.filter((r) => r.type === "Functional").length,
  nonFunctional: initialRequirements.filter((r) => r.type === "Non-Functional").length,
  constraints: initialRequirements.filter((r) => r.type === "Constraint").length,
  approved: initialRequirements.filter((r) => r.status === "Approved").length,
  inReview: initialRequirements.filter((r) => r.status === "In Review").length,
  open: initialRequirements.filter((r) => r.status === "Open").length,
  conflicts: initialRequirements.filter((r) => r.status === "With Conflicts").length,
};
