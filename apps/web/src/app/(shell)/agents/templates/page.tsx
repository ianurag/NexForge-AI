import type { Metadata } from "next";
import { AgentTemplatesView } from "@/components/agents/templates/agent-templates-view";

export const metadata: Metadata = {
  title: "Agent Templates — NexForge AI",
  description:
    "Twenty pre-configured SDLC agent blueprints. Choose a template, review its configuration and customise it before registering.",
};

export default function AgentTemplatesPage() {
  return <AgentTemplatesView />;
}
