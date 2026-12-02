import type { Metadata } from "next";
import { RegisterAgentView } from "@/components/agents/register/register-agent-view";

export const metadata: Metadata = {
  title: "Register a new agent — NexForge AI",
  description:
    "Configure an agent's identity, model, tools, knowledge and guardrails, then register it to a project.",
};

export default async function RegisterAgentPage({
  searchParams,
}: {
  searchParams: Promise<{ template?: string }>;
}) {
  const { template } = await searchParams;

  return (
    <RegisterAgentView
      projectName="Customer Portal Revamp"
      initialTemplateId={template}
    />
  );
}
