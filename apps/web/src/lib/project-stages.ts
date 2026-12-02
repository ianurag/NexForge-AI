export const projectStages = [
  { slug: "overview", label: "Overview", icon: "dashboard" },
  { slug: "requirements", label: "Requirements", icon: "file-text", gate: "G1" },
  { slug: "architecture", label: "Architecture", icon: "network", gate: "G2" },
  { slug: "design", label: "Design", icon: "layers" },
  { slug: "agents", label: "Agents", icon: "bot" },
  { slug: "flow", label: "Flow", icon: "workflow" },
  { slug: "build", label: "Build", icon: "code" },
  { slug: "guard", label: "Guard", icon: "shield" },
  { slug: "deploy", label: "Deploy", icon: "rocket" },
  { slug: "pulse", label: "Pulse", icon: "activity" },
] as const;

export type ProjectStage = (typeof projectStages)[number];
