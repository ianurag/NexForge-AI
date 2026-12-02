import type { Metadata } from "next";
import { DeploymentsView } from "@/components/deployments/deployments-view";

export const metadata: Metadata = {
  title: "Deployments — NexForge AI",
  description:
    "Environments, immutable artifacts, CI/CD pipelines and approval-based production releases.",
};

export default function DeploymentsPage() {
  return <DeploymentsView />;
}
