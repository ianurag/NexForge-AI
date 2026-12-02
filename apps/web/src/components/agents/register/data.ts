import {
  agentTemplates,
  templateCategories,
  templateAgentTypes,
  templatePhases,
  type AgentCategory,
  type AgentTemplate,
  type AgentType,
  type SdlcPhase,
} from "../template-data";

export { agentTemplates, templateCategories, templateAgentTypes, templatePhases };
export type { AgentCategory, AgentTemplate, AgentType, SdlcPhase };

export type AgentDraft = {
  name: string;
  type: string;
  category: AgentCategory;
  creation: "template" | "scratch";
  description: string;
  templateId: string;
  tags: string[];

  provider: string;
  model: string;
  runtime: string;
  executionMode: string;
  maxTokens: string;
  temperature: number;
  topP: number;
  frequencyPenalty: number;
  presencePenalty: number;

  systemPrompt: string;
  persona: string;
  responseStyle: string;
  structuredOutput: boolean;
  citations: boolean;

  tools: string[];
  knowledge: string[];

  memory: string;
  memoryRetention: string;

  guardrails: {
    contentSafety: boolean;
    piiRedaction: boolean;
    projectScope: boolean;
    promptInjection: boolean;
    humanApproval: boolean;
    costLimit: boolean;
    costAmount: string;
    costPeriod: string;
  };

  observability: {
    traces: boolean;
    logs: boolean;
    alerts: boolean;
    sampleRate: string;
  };
};

export const agentSteps = [
  {
    label: "Basic Information",
    short: "Basic Info",
    description: "Agent identity and purpose",
    icon: "bot",
  },
  {
    label: "Intelligence & Instructions",
    short: "Intelligence",
    description: "Define behaviour and objectives",
    icon: "brain",
  },
  {
    label: "Capabilities & Tools",
    short: "Capabilities",
    description: "Enable tools and integrations",
    icon: "wrench",
  },
  {
    label: "Guardrails & Policies",
    short: "Guardrails",
    description: "Set boundaries and controls",
    icon: "shield",
  },
  {
    label: "Test & Activate",
    short: "Activate",
    description: "Validate and register",
    icon: "zap",
  },
] as const;

const typeIcons: Record<AgentType, string> = {
  "Master Agent": "workflow",
  "Supervisor Agent": "users",
  "Specialist Agent": "bot",
  "Reviewer Agent": "shield-check",
  "Sub-agent": "blocks",
  "Any Type": "sparkles",
};

const typeHints: Record<AgentType, string> = {
  "Master Agent": "Owns routing, budgets and gate sequencing",
  "Supervisor Agent": "Delegates to specialist workers",
  "Specialist Agent": "Focused role with a narrow tool scope",
  "Reviewer Agent": "Independent checks, no write access",
  "Sub-agent": "Narrow helper invoked by a supervisor",
  "Any Type": "No restriction on delegation level",
};

export const agentTypes = templateAgentTypes.map((label) => ({
  value: label.toLowerCase().replace(/[^a-z]+/g, "-"),
  label,
  icon: typeIcons[label],
  hint: typeHints[label],
}));

const categoryIcons: Record<AgentCategory, string> = {
  "Business Analysis": "file-text",
  Architecture: "network",
  Development: "code",
  "UI/UX": "image",
  "Testing & Quality": "flask",
  Security: "shield",
  DevOps: "rocket",
  Custom: "plus",
};

export const agentCategories = templateCategories.map((label) => ({
  value: label,
  label,
  icon: categoryIcons[label],
}));

export const phaseOptions = templatePhases.map((label) => ({
  value: label,
  label,
}));

export const providers = [
  { value: "openai", label: "OpenAI", icon: "sparkles" },
  { value: "anthropic", label: "Anthropic", icon: "bot" },
  { value: "google", label: "Google Vertex", icon: "cloud" },
  { value: "azure", label: "Azure OpenAI", icon: "server" },
  { value: "local", label: "Self-hosted", icon: "database" },
];

export const modelsByProvider: Record<
  string,
  { value: string; label: string; hint?: string; badge?: string }[]
> = {
  openai: [
    { value: "gpt-5.1", label: "GPT-5.1", hint: "128k context · best reasoning", badge: "Recommended" },
    { value: "gpt-5.1-mini", label: "GPT-5.1 mini", hint: "64k context · cost efficient" },
    { value: "o4-mini", label: "o4-mini", hint: "32k context · fast planning" },
  ],
  anthropic: [
    { value: "claude-opus-4-5", label: "Claude Opus 4.5", hint: "200k context · deep analysis" },
    { value: "claude-sonnet-4-5", label: "Claude Sonnet 4.5", hint: "200k context · balanced" },
    { value: "claude-haiku-4-5", label: "Claude Haiku 4.5", hint: "200k context · high throughput" },
  ],
  google: [
    { value: "gemini-2-5-pro", label: "Gemini 2.5 Pro", hint: "1M context · multimodal" },
    { value: "gemini-2-5-flash", label: "Gemini 2.5 Flash", hint: "1M context · low latency" },
  ],
  azure: [
    { value: "azure-gpt-5-1", label: "GPT-5.1 (Azure)", hint: "EU data boundary" },
    { value: "azure-gpt-5-1-mini", label: "GPT-5.1 mini (Azure)", hint: "EU data boundary" },
  ],
  local: [
    { value: "llama-4-70b", label: "Llama 4 70B", hint: "On-prem · no egress" },
    { value: "qwen-3-32b", label: "Qwen 3 32B", hint: "On-prem · no egress" },
  ],
};

export const runtimes = [
  { value: "managed", label: "Managed", hint: "Platform-hosted execution" },
  { value: "serverless", label: "Serverless", hint: "Cold-start tolerant tasks" },
  { value: "dedicated", label: "Dedicated pool", hint: "Reserved concurrency" },
  { value: "self-hosted", label: "Self-hosted runner", hint: "Inside your VPC" },
];

export const executionModes = [
  { value: "tool-enabled", label: "Tool-enabled", hint: "Reason, act, observe" },
  { value: "read-only", label: "Read-only", hint: "No write actions" },
  { value: "plan-then-act", label: "Plan-then-act", hint: "Single approval per plan" },
  { value: "deterministic", label: "Deterministic only", hint: "No model sampling" },
];

export const maxTokenOptions = ["4,096", "8,192", "16,384", "32,768", "128,000"].map(
  (value) => ({ value, label: value }),
);

export const personas = [
  { value: "planner", label: "Planner" },
  { value: "implementer", label: "Implementer" },
  { value: "reviewer", label: "Reviewer" },
  { value: "analyst", label: "Analyst" },
  { value: "operator", label: "Operator" },
];

export const responseStyles = [
  { value: "concise", label: "Concise" },
  { value: "detailed", label: "Detailed" },
  { value: "structured", label: "Structured" },
  { value: "narrative", label: "Narrative" },
];

export type AgentTool = {
  id: string;
  name: string;
  icon: string;
  description: string;
  scope: string;
  write: boolean;
};

export const agentTools: AgentTool[] = [
  {
    id: "file-search",
    name: "File search",
    icon: "file-text",
    description: "Search and read project files",
    scope: "Workspace",
    write: false,
  },
  {
    id: "jira",
    name: "Jira",
    icon: "layers",
    description: "Create and update tasks",
    scope: "Project board",
    write: true,
  },
  {
    id: "confluence",
    name: "Confluence",
    icon: "book",
    description: "Read knowledge pages",
    scope: "Read only",
    write: false,
  },
  {
    id: "github",
    name: "GitHub",
    icon: "github",
    description: "Read code and create PRs",
    scope: "Repository",
    write: true,
  },
  {
    id: "terminal",
    name: "Sandbox terminal",
    icon: "terminal",
    description: "Run builds and tests in isolation",
    scope: "Ephemeral container",
    write: true,
  },
  {
    id: "browser",
    name: "Browser",
    icon: "globe",
    description: "Exercise the running application",
    scope: "Preview URL",
    write: false,
  },
  {
    id: "database",
    name: "Postgres",
    icon: "database",
    description: "Query schemas with a read-only role",
    scope: "Read only",
    write: false,
  },
  {
    id: "figma",
    name: "Figma",
    icon: "image",
    description: "Read frames and design tokens",
    scope: "Read only",
    write: false,
  },
  {
    id: "webhooks",
    name: "Webhooks",
    icon: "zap",
    description: "Notify external systems on events",
    scope: "Projects endpoint",
    write: true,
  },
];

export type KnowledgeSource = {
  id: string;
  name: string;
  detail: string;
  icon: string;
  size: string;
};

export const knowledgeSources: KnowledgeSource[] = [
  {
    id: "project-docs",
    name: "Project documents (SharePoint)",
    detail: "BRD, SRS, clarification log",
    icon: "folder",
    size: "42 docs",
  },
  {
    id: "design-system",
    name: "Design system (Confluence)",
    detail: "Tokens, components, UX criteria",
    icon: "layers",
    size: "18 pages",
  },
  {
    id: "api-contracts",
    name: "API contracts (Repository)",
    detail: "OpenAPI 3.1 and ADR set",
    icon: "git-branch",
    size: "9 specs",
  },
  {
    id: "backlog",
    name: "Product backlog (Jira)",
    detail: "Epics, stories and acceptance criteria",
    icon: "list-checks",
    size: "268 items",
  },
];

export const memoryOptions = [
  { value: "none", label: "No memory", hint: "Each invocation starts clean" },
  { value: "session", label: "Session memory", hint: "Retained for one execution" },
  { value: "project", label: "Project memory", hint: "Shared across the project team" },
  { value: "long-term", label: "Long-term memory", hint: "Retained for 90 days" },
];

export const retentionOptions = [
  { value: "7d", label: "7 days" },
  { value: "30d", label: "30 days" },
  { value: "90d", label: "90 days" },
  { value: "session", label: "Session only" },
];

export const sampleRateOptions = [
  { value: "10", label: "10% of traces" },
  { value: "25", label: "25% of traces" },
  { value: "50", label: "50% of traces" },
  { value: "100", label: "Every trace" },
];

export const costPeriods = [
  { value: "day", label: "per day" },
  { value: "week", label: "per week" },
  { value: "month", label: "per month" },
];

export const initialDraft: AgentDraft = {
  name: "",
  type: "specialist",
  category: "Development",
  creation: "template",
  description: "",
  templateId: "custom",
  tags: [],

  provider: "openai",
  model: "gpt-5.1",
  runtime: "managed",
  executionMode: "tool-enabled",
  maxTokens: "8,192",
  temperature: 0.2,
  topP: 1,
  frequencyPenalty: 0,
  presencePenalty: 0,

  systemPrompt:
    "You are a project planning agent for the Customer Portal Revamp. Use project context, epics, tasks and dependencies to create plans, estimates and updates.",
  persona: "planner",
  responseStyle: "concise",
  structuredOutput: true,
  citations: true,

  tools: ["file-search"],
  knowledge: ["project-docs"],

  memory: "project",
  memoryRetention: "30d",

  guardrails: {
    contentSafety: true,
    piiRedaction: true,
    projectScope: true,
    promptInjection: true,
    humanApproval: true,
    costLimit: true,
    costAmount: "10.00",
    costPeriod: "day",
  },

  observability: {
    traces: true,
    logs: true,
    alerts: true,
    sampleRate: "25",
  },
};

export function templateDraft(template: AgentTemplate, base: AgentDraft): AgentDraft {
  return {
    ...base,
    creation: template.custom ? "scratch" : "template",
    templateId: template.id,
    name: template.custom ? "" : template.name,
    type: template.agentType.toLowerCase().replace(/[^a-z]+/g, "-"),
    category: template.category,
    description: template.description,
    tags: [...template.tags],
    provider: template.provider,
    model: template.model,
    persona: template.persona.toLowerCase(),
    responseStyle: template.responseStyle.toLowerCase(),
    systemPrompt: template.prompt,
    tools: [...template.tools],
    knowledge: [...template.knowledge],
  };
}
