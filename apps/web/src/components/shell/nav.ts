export type NavItem = {
  href: string;
  label: string;
  icon: string;
  badge?: string;
  description?: string;
};

export const primaryNav: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: "dashboard", description: "Command Center" },
  { href: "/projects", label: "Projects", icon: "folder", description: "Portfolio of BRD-to-deployment projects" },
  { href: "/runs", label: "Workflows", icon: "workflow", description: "Live and historical agent runs" },
  { href: "/agents", label: "Agents", icon: "bot", description: "Agent registry and configuration" },
  { href: "/approvals", label: "Approvals", icon: "shield-check", badge: "12", description: "Pending gate decisions" },
  { href: "/builds", label: "Builds", icon: "hammer", description: "Task graph and pull requests" },
  { href: "/deployments", label: "Deployments", icon: "rocket", description: "Environments and releases" },
  { href: "/reports", label: "Reports", icon: "bar-chart", description: "Delivery evidence and cost" },
];

export const secondaryNav: NavItem[] = [
  { href: "/admin", label: "Admin", icon: "settings", description: "Users, RBAC, providers, budgets" },
];

export const allNav = [...primaryNav, ...secondaryNav];
