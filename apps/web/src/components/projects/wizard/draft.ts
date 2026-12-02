export type ProjectType = "web" | "mobile" | "api" | "internal" | "other";
export type TemplateId =
  | "fullstack"
  | "enterprise"
  | "api"
  | "microservices"
  | "custom";
export type Policy = "standard" | "accelerated" | "restricted";

export interface Draft {
  name: string;
  key: string;
  description: string;
  logo: { name: string; size: number } | null;
  owner: string;
  visibility: string;
  repo: string;
  tags: string[];
  type: ProjectType;
  template: TemplateId;
  deployTemplate: string;
  buildLocation: string;
  buildAlias: string;
  urlAlias: string;
  runtime: string;
  advanced: {
    region: string;
    instance: string;
    minReplicas: string;
    maxReplicas: string;
    healthPath: string;
  };
  brd: { name: string; size: number } | null;
  intake: { anchors: boolean; srs: boolean; acceptance: boolean };
  stack: { frontend: string; backend: string; database: string; auth: string };
  environments: { staging: boolean; production: boolean; region: string };
  envVars: { key: string; value: string }[];
  governance: { policy: Policy; budget: string };
}

export const STEPS = [
  "Project Details",
  "Requirements (BRD)",
  "Technology & Template",
  "Deployment",
  "Review & Create",
] as const;

export const initialDraft: Draft = {
  name: "Customer Portal Revamp",
  key: "customer-portal",
  description:
    "Modernize the existing customer portal with improved UX, self-service features, and integrated support.",
  logo: { name: "cp-logo.png", size: 24576 },
  owner: "anurag",
  visibility: "private",
  repo: "https://github.com/acme/customer-portal",
  tags: ["Customer Portal", "Modernization", "AI-SDLC"],
  type: "web",
  template: "fullstack",
  deployTemplate: "aws-ecs",
  buildLocation: "github-actions",
  buildAlias: "main",
  urlAlias: "customer-portal",
  runtime: "docker",
  advanced: {
    region: "us-east-1",
    instance: "small",
    minReplicas: "2",
    maxReplicas: "10",
    healthPath: "/healthz",
  },
  brd: null,
  intake: { anchors: true, srs: true, acceptance: true },
  stack: {
    frontend: "react",
    backend: "fastapi",
    database: "postgres",
    auth: "oidc",
  },
  environments: { staging: true, production: true, region: "us-east-1" },
  envVars: [{ key: "FEATURE_FLAGS", value: "portal-v2" }],
  governance: { policy: "standard", budget: "250" },
};

export const owners = [
  { value: "anurag", label: "Anurag Chatterjee", hint: "Product Owner" },
  { value: "priya", label: "Priya Raman", hint: "Business Analyst" },
  { value: "marcus", label: "Marcus Bell", hint: "Platform Lead" },
];

export const visibilityOptions = [
  { value: "private", label: "Private", hint: "Invited members only", icon: "lock" },
  { value: "internal", label: "Internal", hint: "Visible to your organisation", icon: "users" },
  { value: "public", label: "Public", hint: "Anyone with the link", icon: "globe" },
];

export const projectTypes: {
  id: ProjectType;
  label: string;
  icon: string;
}[] = [
  { id: "web", label: "Web Application", icon: "monitor" },
  { id: "mobile", label: "Mobile Application", icon: "smartphone" },
  { id: "api", label: "API / Integration", icon: "code" },
  { id: "internal", label: "Internal Tool", icon: "grid" },
  { id: "other", label: "Other", icon: "ellipsis" },
];

export const templates: {
  id: TemplateId;
  label: string;
  hint: string;
  icon: string;
}[] = [
  { id: "fullstack", label: "Full-Stack Web App", hint: "React + FastAPI", icon: "layers" },
  { id: "enterprise", label: "Enterprise Web App", hint: "Angular + Java", icon: "network" },
  { id: "api", label: "API Service", hint: "FastAPI", icon: "code" },
  { id: "microservices", label: "Microservices", hint: "Spring Boot", icon: "boxes" },
  { id: "custom", label: "Custom", hint: "Define your own", icon: "settings" },
];

export const templateOptions = [
  { value: "aws-ecs", label: "AWS - Container (ECS)", badge: "Recommended" },
  { value: "azure-aca", label: "Azure - Container Apps" },
  { value: "gcp-cloudrun", label: "GCP - Cloud Run" },
  { value: "k8s", label: "Kubernetes - Self-hosted" },
];

export const buildLocations = [
  { value: "github-actions", label: "GitHub Actions" },
  { value: "gitlab-ci", label: "GitLab CI" },
  { value: "jenkins", label: "Jenkins" },
  { value: "none", label: "NexForge managed runner" },
];

export const branches = [
  { value: "main", label: "main" },
  { value: "develop", label: "develop" },
  { value: "release", label: "release" },
];

export const runtimes = [
  { value: "docker", label: "Docker (Container)" },
  { value: "serverless", label: "Serverless" },
  { value: "vm", label: "Virtual Machine" },
];

export const regions = [
  { value: "us-east-1", label: "us-east-1 · N. Virginia" },
  { value: "us-west-2", label: "us-west-2 · Oregon" },
  { value: "eu-west-1", label: "eu-west-1 · Ireland" },
  { value: "ap-south-1", label: "ap-south-1 · Mumbai" },
];

export const instanceSizes = [
  { value: "small", label: "Small · 2 vCPU / 4 GB" },
  { value: "medium", label: "Medium · 4 vCPU / 8 GB" },
  { value: "large", label: "Large · 8 vCPU / 16 GB" },
];

export const frontends = [
  { value: "next", label: "Next.js 15" },
  { value: "react", label: "React 19 + Vite" },
  { value: "angular", label: "Angular 19" },
  { value: "vue", label: "Vue 3" },
];

export const backends = [
  { value: "fastapi", label: "Python · FastAPI" },
  { value: "node", label: "Node · NestJS" },
  { value: "spring", label: "Java · Spring Boot" },
  { value: "dotnet", label: ".NET 9" },
];

export const databases = [
  { value: "postgres", label: "PostgreSQL 17" },
  { value: "mysql", label: "MySQL 8" },
  { value: "mongo", label: "MongoDB 7" },
  { value: "none", label: "No database" },
];

export const authProviders = [
  { value: "oidc", label: "OIDC / SSO" },
  { value: "saml", label: "SAML 2.0" },
  { value: "magic", label: "Email magic link" },
  { value: "none", label: "None" },
];

export const policies: { id: Policy; name: string; hint: string }[] = [
  { id: "standard", name: "Standard", hint: "G1–G4, production requires G4" },
  { id: "accelerated", name: "Accelerated", hint: "G1, G2 and G4 only" },
  { id: "restricted", name: "Restricted", hint: "All gates plus security review" },
];

export function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 32);
}

export function formatBytes(bytes: number) {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}
