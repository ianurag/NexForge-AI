/**
 * Central configuration models for the Admin control plane.
 *
 * These types are the single contract shared by every Admin tab and, from
 * there, by the rest of the application. Nothing in a component should define
 * its own configuration shape.
 *
 * Secrets are never modelled as values: only `secretRef` / `credentialRef`
 * labels that point at the vault.
 */

export type ConfigScope = "organisation" | "environment" | "project";

/** Where a value came from. Inherited values are read-only unless overridable. */
export type Origin = "organisation" | "environment" | "project" | "override";

export type ConfigValue<T> = {
  value: T;
  origin: Origin;
  /** Mandatory organisation policy — no downstream override. */
  locked?: boolean;
  /** Set when an override is permitted on a lower scope. */
  overridable?: boolean;
};

/* ------------------------------------------------------------------ */
/* Users, roles, policies                                              */
/* ------------------------------------------------------------------ */

export type AccountStatus = "active" | "invited" | "suspended";
export type MfaStatus = "enabled" | "disabled" | "enforced";

export type AdminUser = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  avatar: string;
  employeeId: string;
  organisation: string;
  department: string;
  designation: string;
  roleId: string;
  groupIds: string[];
  projectIds: string[];
  status: AccountStatus;
  authMethod: "password" | "sso" | "google" | "saml";
  mfa: MfaStatus;
  lastLogin: string;
  createdAt: string;
};

export type PermissionAction =
  | "view"
  | "create"
  | "edit"
  | "delete"
  | "execute"
  | "approve"
  | "publish"
  | "export"
  | "configure"
  | "manage";

export const permissionActions: PermissionAction[] = [
  "view",
  "create",
  "edit",
  "delete",
  "execute",
  "approve",
  "publish",
  "export",
  "configure",
  "manage",
];

export const permissionModules = [
  "Dashboard",
  "Projects",
  "Workflows",
  "Agents",
  "Approvals",
  "Builds",
  "Deployments",
  "Reports",
  "Admin",
  "Settings",
] as const;

export type PermissionModule = (typeof permissionModules)[number];

export type Role = {
  id: string;
  name: string;
  description: string;
  /** module → allowed actions */
  permissions: Record<string, PermissionAction[]>;
  accessibleModules: string[];
  accessibleProjects: "all" | string[];
  accessibleEnvironments: "all" | string[];
  approvalAuthority: boolean;
  agentExecution: boolean;
  deployment: boolean;
  administrative: boolean;
  status: "active" | "inactive";
  system: boolean;
  userCount: number;
};

export type Group = {
  id: string;
  name: string;
  description: string;
  roleId: string;
  memberIds: string[];
  scope: string;
};

export type Invitation = {
  id: string;
  email: string;
  roleId: string;
  invitedBy: string;
  sentAt: string;
  expiresAt: string;
  status: "pending" | "accepted" | "expired" | "revoked";
};

export type AccessPolicy = {
  id: string;
  name: string;
  roleIds: string[];
  sessionTimeoutMinutes: number;
  maxConcurrentSessions: number;
  mfaRequired: boolean;
  ipAllowlist: string[];
  loginRestrictions: string;
  lockoutThreshold: number;
  lockoutMinutes: number;
  passwordMinLength: number;
  passwordRotationDays: number;
  status: "enforced" | "draft";
};

/* ------------------------------------------------------------------ */
/* Agent & tool registry                                               */
/* ------------------------------------------------------------------ */

export type AgentType =
  | "Master Agent"
  | "Supervisor Agent"
  | "Specialist Agent"
  | "Sub-agent";

export type AgentRecord = {
  id: string;
  name: string;
  description: string;
  type: AgentType;
  category: string;
  icon: string;
  providerId: string;
  modelId: string;
  systemInstructions: string;
  objective: string;
  inputSchema: string;
  outputSchema: string;
  toolIds: string[];
  knowledgeIds: string[];
  guardrailIds: string[];
  qualityGates: string[];
  executionPolicyId: string;
  owner: string;
  version: string;
  status: "active" | "draft" | "paused";
  lastExecution: string;
  totalExecutions: number;
  successRate: number;
  templateId?: string;
  locked?: boolean;
};

export type AiProvider = {
  id: string;
  name: string;
  type: "openai" | "anthropic" | "google" | "azure" | "bedrock" | "custom";
  baseUrl: string;
  credentialRef: string;
  organisationId: string;
  models: string[];
  defaultModel: string;
  fallbackModel: string;
  requestTimeoutMs: number;
  rateLimitPerMinute: number;
  monthlyBudgetUsd: number;
  connection: "connected" | "unverified" | "error";
  enabled: boolean;
};

export type AiModel = {
  id: string;
  name: string;
  identifier: string;
  providerId: string;
  category: "reasoning" | "coding" | "lightweight" | "embedding" | "vision";
  contextWindow: number;
  maxOutputTokens: number;
  temperature: number;
  topP: number;
  toolCalling: boolean;
  structuredOutput: boolean;
  vision: boolean;
  reasoning: boolean;
  inputPricePerMTok: number;
  outputPricePerMTok: number;
  allowedCategories: string[];
  status: "active" | "deprecated";
};

export type ToolRecord = {
  id: string;
  name: string;
  description: string;
  category: string;
  type:
    | "Built-in Function"
    | "REST API"
    | "MCP Tool"
    | "Python Function"
    | "Shell Command"
    | "External Service"
    | "External Agent Endpoint";
  executionMethod: string;
  endpointRef: string;
  httpMethod: string;
  authMethod: string;
  credentialRef: string;
  inputSchema: string;
  outputSchema: string;
  timeoutMs: number;
  retryPolicy: string;
  requiredPermissions: string[];
  allowedAgentIds: string[];
  allowedEnvironments: string[];
  humanApproval: boolean;
  sandbox: boolean;
  version: string;
  status: "active" | "disabled";
};

export type McpServer = {
  id: string;
  name: string;
  description: string;
  transport: "stdio" | "sse" | "streamable-http";
  endpoint: string;
  args: string;
  envRefs: string[];
  authMethod: string;
  availableTools: number;
  allowedTools: string[];
  connectionTimeoutMs: number;
  health: "healthy" | "degraded" | "offline" | "unknown";
  enabled: boolean;
};

export type KnowledgeSource = {
  id: string;
  name: string;
  description: string;
  sourceType: "upload" | "repository" | "confluence" | "sharepoint" | "url";
  location: string;
  fileTypes: string[];
  embeddingModelId: string;
  indexingStatus: "indexed" | "indexing" | "stale" | "failed";
  chunkSize: number;
  retrieval: string;
  refreshFrequency: string;
  accessPermissions: string;
  agentIds: string[];
  version: string;
  lastUpdated: string;
};

/* ------------------------------------------------------------------ */
/* Guardrails & policies                                               */
/* ------------------------------------------------------------------ */

export type Guardrail = {
  id: string;
  name: string;
  description: string;
  category:
    | "Input Validation"
    | "Output Validation"
    | "Prompt Injection Protection"
    | "Sensitive Data Protection"
    | "Behavioural Restrictions"
    | "Tool Access Control"
    | "Content Validation"
    | "Security Validation"
    | "Budget Control"
    | "Human Approval";
  validationType: string;
  stage:
    | "Before Agent Execution"
    | "Before Model Request"
    | "Before Tool Execution"
    | "After Tool Execution"
    | "After Model Response"
    | "Before Workflow Handoff"
    | "Before Deployment";
  rules: string;
  validatorRef: string;
  severity: "critical" | "high" | "medium" | "low";
  failureAction:
    | "Block Execution"
    | "Redact Sensitive Content"
    | "Request Human Approval"
    | "Retry Within Policy"
    | "Escalate"
    | "Log Warning";
  agentIds: string[];
  workflowIds: string[];
  environments: string[];
  mandatory: boolean;
  priority: number;
  version: string;
  status: "active" | "draft";
  /** Organisation-level guardrails cannot be overridden downstream. */
  locked?: boolean;
};

export type ExecutionPolicy = {
  id: string;
  name: string;
  maxTokens: number;
  maxModelCalls: number;
  maxCostUsd: number;
  maxDurationMinutes: number;
  maxRetries: number;
  maxIterations: number;
  maxConcurrentAgents: number;
  maxDelegationDepth: number;
  allowedModelIds: string[];
  allowedToolIds: string[];
  allowedDomains: string[];
  sandboxRequired: boolean;
  workspaceRestriction: string;
  productionRestriction: string;
  failureStrategy: string;
  escalationRecipient: string;
  scope: ConfigScope;
};

export type ApprovalPolicy = {
  id: string;
  name: string;
  gate: "G1" | "G2" | "G3" | "G4";
  triggerCondition: string;
  approverRoleId: string;
  assignedApprover: string;
  minApprovals: number;
  slaHours: number;
  escalation: string;
  rejectionBehaviour: string;
  expiryHours: number;
  environment: string;
  mandatory: boolean;
};

export type QualityGate = {
  id: string;
  name: string;
  category: string;
  metric: string;
  operator: ">=" | "<=" | "==" | ">" | "<";
  threshold: string;
  blocking: boolean;
  stage: string;
  environment: string;
  evidence: string;
  failureAction: string;
};

export type DataProtectionPolicy = {
  sensitiveDataDetection: boolean;
  piiMasking: boolean;
  credentialRedaction: boolean;
  retentionDays: number;
  allowedSources: string[];
  restrictedSources: string[];
  externalTransfer: "blocked" | "approval" | "allowed";
  providerDataSharing: "no-training" | "standard";
  restrictedPatterns: string;
};

export type Violation = {
  id: string;
  agentId: string;
  workflow: string;
  project: string;
  guardrailId: string;
  description: string;
  severity: "critical" | "high" | "medium" | "low";
  actionTaken: string;
  timestamp: string;
  resolution: "open" | "resolved" | "accepted";
};

/* ------------------------------------------------------------------ */
/* Integrations                                                        */
/* ------------------------------------------------------------------ */

export type IntegrationCategory =
  | "Source Control"
  | "CI/CD"
  | "Project Management"
  | "Cloud & Hosting"
  | "Communication"
  | "Custom";

export type Integration = {
  id: string;
  name: string;
  provider: string;
  category: IntegrationCategory;
  baseUrl: string;
  organisation: string;
  resource: string;
  authType: "oauth" | "pat" | "app" | "basic" | "ssh";
  credentialRef: string;
  scopes: string[];
  projectIds: string[];
  environments: string[];
  timeoutMs: number;
  retryPolicy: string;
  syncFrequency: string;
  webhook: string;
  lastSync: string;
  status: "connected" | "unverified" | "error" | "disconnected";
  enabled: boolean;
};

export type Credential = {
  id: string;
  name: string;
  type: "oauth-token" | "pat" | "api-key" | "ssh-key" | "basic";
  secretRef: string;
  integrationId: string;
  allowedAgents: string[];
  allowedEnvironments: string[];
  expiresAt: string;
  rotationPolicy: string;
  lastRotated: string;
  status: "active" | "expiring" | "revoked";
};

/* ------------------------------------------------------------------ */
/* Environments                                                        */
/* ------------------------------------------------------------------ */

export type EnvironmentRecord = {
  id: string;
  name: string;
  type: "development" | "testing" | "uat" | "staging" | "production";
  description: string;
  provider: string;
  region: string;
  account: string;
  deploymentMethod: string;
  runtime: string;
  baseUrl: string;
  domain: string;
  urlAlias: string;
  deploymentPath: string;
  projectIds: string[];
  approvalPolicyId: string;
  cpuLimit: string;
  memoryLimit: string;
  healthEndpoint: string;
  rollbackStrategy: string;
  status: "healthy" | "degraded" | "disabled";
  protected: boolean;
};

export type DeploymentTemplate = {
  id: string;
  name: string;
  description: string;
  applicationType: string;
  stack: string[];
  provider: string;
  repository: string;
  branch: string;
  rootDirectory: string;
  installCommand: string;
  buildCommand: string;
  buildLocation: string;
  outputDirectory: string;
  artifactType: string;
  deployCommand: string;
  deployDestination: string;
  urlPattern: string;
  envVarRefs: string[];
  healthCheckUrl: string;
  preHooks: string;
  postHooks: string;
  rollback: string;
  approvalRequired: boolean;
  version: string;
  status: "active" | "draft";
};

export type BuildRunner = {
  id: string;
  name: string;
  type: "hosted" | "self-hosted" | "container";
  location: string;
  os: string;
  image: string;
  cpu: number;
  memoryGb: number;
  diskGb: number;
  maxConcurrentJobs: number;
  timeoutMinutes: number;
  networkPolicy: string;
  projectIds: string[];
  health: "healthy" | "degraded" | "offline";
};

export type EnvVariable = {
  id: string;
  name: string;
  /** Either a literal (non-sensitive) value or a secret reference. */
  valueRef: string;
  secret: boolean;
  environmentId: string;
  projectId: string;
  type: "string" | "number" | "boolean" | "url" | "json";
  required: boolean;
  lastUpdated: string;
};

export type DomainRecord = {
  id: string;
  domain: string;
  alias: string;
  projectId: string;
  environmentId: string;
  dns: "verified" | "pending" | "failed";
  ssl: "active" | "issuing" | "failed";
  verification: "verified" | "pending";
};

/* ------------------------------------------------------------------ */
/* Audit                                                               */
/* ------------------------------------------------------------------ */

export type ActorType = "User" | "Agent" | "System";

export type AuditEntry = {
  id: string;
  timestamp: string;
  actor: string;
  actorType: ActorType;
  action: string;
  resourceType: string;
  resourceId: string;
  previous?: string;
  updated?: string;
  project?: string;
  environment?: string;
  origin: string;
  result: "success" | "denied" | "error";
  correlationId: string;
};

export type AgentExecutionLog = {
  id: string;
  agentId: string;
  agentVersion: string;
  workflowRunId: string;
  model: string;
  inputSummary: string;
  outputSummary: string;
  toolInvocations: number;
  inputTokens: number;
  outputTokens: number;
  costUsd: number;
  durationMs: number;
  retries: number;
  guardrailResult: "passed" | "warned" | "blocked";
  error?: string;
  status: "success" | "failed" | "running";
};

export type SecurityEvent = {
  id: string;
  type: string;
  resource: string;
  severity: "critical" | "high" | "medium" | "low";
  detectedAt: string;
  guardrailRef: string;
  source: string;
  actionTaken: string;
  owner: string;
  resolution: "open" | "investigating" | "resolved";
};

export type ApiLog = {
  id: string;
  timestamp: string;
  method: string;
  path: string;
  status: number;
  latencyMs: number;
  actor: string;
  ip: string;
};

export type IntegrationLog = {
  id: string;
  timestamp: string;
  integrationId: string;
  operation: string;
  status: "success" | "failed";
  durationMs: number;
  detail: string;
};

export type DeploymentLog = {
  id: string;
  timestamp: string;
  release: string;
  environmentId: string;
  stage: string;
  status: "success" | "failed" | "running";
  durationMs: number;
  detail: string;
};

/* ------------------------------------------------------------------ */
/* Platform settings                                                   */
/* ------------------------------------------------------------------ */

export type GeneralSettings = {
  appName: string;
  appDescription: string;
  organisationName: string;
  productOwner: string;
  timeZone: string;
  language: string;
  dateFormat: string;
  timeFormat: string;
  currency: string;
  supportEmail: string;
  baseUrl: string;
  landingPage: string;
};

export type BrandingSettings = {
  logoText: string;
  favicon: string;
  loginLogo: string;
  loginBackground: string;
  primary: string;
  secondary: string;
  accent: string;
  defaultTheme: "light" | "dark" | "system";
  typography: string;
  sidebarStyle: "expanded" | "compact";
  footerText: string;
  copyright: string;
};

export type ModuleRecord = {
  id: string;
  name: string;
  label: string;
  icon: string;
  order: number;
  parent: string | null;
  route: string;
  enabled: boolean;
  visibleRoles: string[];
  featureFlag: string;
  maintenance: boolean;
};

export type SdlcStage = {
  id: string;
  name: string;
  identifier: string;
  description: string;
  icon: string;
  order: number;
  supervisorAgentId: string;
  agentTemplateIds: string[];
  workflowTemplateId: string;
  requiredInputs: string[];
  expectedOutputs: string[];
  guardrailIds: string[];
  qualityGateIds: string[];
  approvalGate: string;
  mandatory: boolean;
  parallel: boolean;
  failureBehaviour: string;
  enabled: boolean;
  /** Security and production approval stages cannot be removed. */
  protected?: boolean;
};

export type AiDefaults = {
  providerId: string;
  reasoningModelId: string;
  codingModelId: string;
  lightweightModelId: string;
  embeddingModelId: string;
  fallbackProviderId: string;
  executionMode: string;
  maxConcurrentProjects: number;
  maxConcurrentAgents: number;
  maxRetries: number;
  executionTimeoutMinutes: number;
  tokenLimit: number;
  projectBudgetUsd: number;
  agentBudgetUsd: number;
  sandboxConfig: string;
  failureStrategy: string;
};

export type NotificationRule = {
  id: string;
  event: string;
  channels: string[];
  recipientRoles: string[];
  recipientGroups: string[];
  template: string;
  frequency: "immediate" | "digest" | "daily";
  escalationMinutes: number;
  enabled: boolean;
};

export type NotificationInfra = {
  smtpHost: string;
  smtpPort: number;
  smtpFrom: string;
  slackWorkspace: string;
  teamsTenant: string;
  webhookEndpoint: string;
};

export type BillingSettings = {
  orgMonthlyBudgetUsd: number;
  projectBudgetUsd: number;
  agentBudgetUsd: number;
  modelBudgetUsd: number;
  infraBudgetUsd: number;
  warningThresholdPct: number;
  hardLimitPct: number;
  resetPeriod: "monthly" | "quarterly";
  allocationMethod: "usage" | "equal" | "custom";
  exceededAction: string;
  currency: string;
  reportFrequency: string;
};

export type StorageSettings = {
  provider: string;
  bucket: string;
  region: string;
  maxUploadMb: number;
  allowedFileTypes: string[];
  documentRetentionDays: number;
  artifactRetentionDays: number;
  logRetentionDays: number;
  backupFrequency: string;
  backupLocation: string;
  encryption: string;
  archivePolicy: string;
};

export type MaintenanceSettings = {
  maintenanceMode: boolean;
  message: string;
  window: string;
  appVersion: string;
  apiVersion: string;
  databaseVersion: string;
  featureFlags: { key: string; label: string; enabled: boolean }[];
  healthCheckIntervalSec: number;
  cacheTtlMinutes: number;
  backupStatus: string;
  disasterRecovery: string;
};

/* ------------------------------------------------------------------ */
/* Versioning                                                          */
/* ------------------------------------------------------------------ */

export type ConfigVersion = {
  id: string;
  label: string;
  createdAt: string;
  author: string;
  changes: string[];
  snapshot: string;
};

export type AdminConfig = {
  users: AdminUser[];
  roles: Role[];
  groups: Group[];
  invitations: Invitation[];
  accessPolicies: AccessPolicy[];
  agents: AgentRecord[];
  providers: AiProvider[];
  models: AiModel[];
  tools: ToolRecord[];
  mcpServers: McpServer[];
  knowledge: KnowledgeSource[];
  guardrails: Guardrail[];
  executionPolicies: ExecutionPolicy[];
  approvalPolicies: ApprovalPolicy[];
  qualityGates: QualityGate[];
  dataProtection: DataProtectionPolicy;
  violations: Violation[];
  integrations: Integration[];
  credentials: Credential[];
  environments: EnvironmentRecord[];
  deploymentTemplates: DeploymentTemplate[];
  buildRunners: BuildRunner[];
  envVariables: EnvVariable[];
  domains: DomainRecord[];
  audit: AuditEntry[];
  agentExecutions: AgentExecutionLog[];
  securityEvents: SecurityEvent[];
  apiLogs: ApiLog[];
  integrationLogs: IntegrationLog[];
  deploymentLogs: DeploymentLog[];
  general: GeneralSettings;
  branding: BrandingSettings;
  modules: ModuleRecord[];
  sdlcStages: SdlcStage[];
  aiDefaults: AiDefaults;
  notifications: NotificationRule[];
  notificationInfra: NotificationInfra;
  billing: BillingSettings;
  storage: StorageSettings;
  maintenance: MaintenanceSettings;
  versions: ConfigVersion[];
  currentVersionId: string;
};

export const adminTabs = [
  { id: "overview", label: "Overview", icon: "dashboard" },
  { id: "users", label: "Users & Access", icon: "users" },
  { id: "registry", label: "Agent & Tool Registry", icon: "bot" },
  { id: "guardrails", label: "Guardrails & Policies", icon: "shield-check" },
  { id: "integrations", label: "Integrations", icon: "link" },
  { id: "environments", label: "Environments", icon: "layers" },
  { id: "audit", label: "Audit & Logs", icon: "clipboard-check" },
  { id: "settings", label: "Platform Settings", icon: "settings" },
] as const;

export type AdminTabId = (typeof adminTabs)[number]["id"];
